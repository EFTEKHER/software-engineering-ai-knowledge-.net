CREATE TABLE products (
  sku   text PRIMARY KEY,
  name  text NOT NULL,
  taka  int  NOT NULL CHECK (taka > 0),
  stock int  NOT NULL CHECK (stock >= 0)      -- the last guard: never below zero
);
CREATE TABLE orders (
  id    int  GENERATED ALWAYS AS IDENTITY (START WITH 1001) PRIMARY KEY,
  ref   text UNIQUE NOT NULL,
  name  text NOT NULL,
  mail  text NOT NULL,
  taka  int  NOT NULL,
  items jsonb NOT NULL,
  at    timestamptz NOT NULL DEFAULT now()
);
INSERT INTO products VALUES ('RICE', 'Rice 5 kg', 400, 10), ('TEA', 'Tea', 60, 4);

CREATE FUNCTION book_order(p_ref text, p_name text, p_mail text, p_items jsonb)
RETURNS TABLE (result text, id int, taka int, missing text) LANGUAGE plpgsql AS $$
#variable_conflict use_column
DECLARE lacking text; total int; fresh int;
BEGIN
  -- hold the products, so that nobody else takes them in the meantime
  PERFORM 1 FROM products WHERE sku IN (SELECT i->>'sku' FROM jsonb_array_elements(p_items) i) ORDER BY sku FOR UPDATE;

  -- the same order once more? give the old answer
  RETURN QUERY SELECT 'known', o.id, o.taka, NULL::text FROM orders o WHERE o.ref = p_ref;
  IF FOUND THEN RETURN; END IF;

  -- is everything there? the same product may stand in two lines
  WITH wish AS (SELECT i->>'sku' AS sku, sum((i->>'n')::int)::int AS n FROM jsonb_array_elements(p_items) i GROUP BY 1)
  SELECT string_agg(coalesce(w.sku, '?'), ', ') FILTER (WHERE p.sku IS NULL OR p.stock < w.n), sum(p.taka * w.n)
    INTO lacking, total FROM wish w LEFT JOIN products p USING (sku);
  IF lacking IS NOT NULL THEN
    RETURN QUERY SELECT 'sold_out', NULL::int, NULL::int, lacking;
    RETURN;
  END IF;

  UPDATE products p SET stock = p.stock - w.n
    FROM (SELECT i->>'sku' AS sku, sum((i->>'n')::int) AS n FROM jsonb_array_elements(p_items) i GROUP BY 1) w WHERE w.sku = p.sku;
  INSERT INTO orders(ref, name, mail, taka, items) VALUES (p_ref, p_name, p_mail, total, p_items) RETURNING orders.id INTO fresh;
  RETURN QUERY SELECT 'new', fresh, total, NULL::text;
END $$;
