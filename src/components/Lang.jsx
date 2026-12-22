import React, { createContext, useContext } from "react";
export const LangContext = createContext("বাংলা + EN");
const bangla = /[ঀ-৿]/;
// Text written as "English · বাংলা" (or "English / বাংলা") keeps only the chosen language.
export function tr(text, lang) {
  if (lang !== "English" && lang !== "বাংলা") return text;
  if (!bangla.test(text)) return text;
  const mark = text.includes(" · ") ? " · " : " / ";
  const parts = text.split(mark);
  if (parts.length < 2) return text;
  const keep = parts.filter((p) => bangla.test(p) === (lang === "বাংলা"));
  return keep.length ? keep.join(mark) : text;
}
export function useTr() {
  const lang = useContext(LangContext);
  return (text) => tr(text, lang);
}
export function T({ children }) {
  const text = useTr()(React.Children.toArray(children).join(""));
  // Full sentences read better on separate lines.
  const parts = text.split(/(?<=[.!]) · /);
  return parts.map((part, i) => (
    <React.Fragment key={i}>
      {i > 0 && <br />}
      {part}
    </React.Fragment>
  ));
}
export function Pair({ en, bn, lang }) {
  return (
    <>
      {lang !== "বাংলা" && en && <p>{en}</p>}
      {lang !== "English" && bn && (
        <p lang="bn" className="bn-text">
          {bn}
        </p>
      )}
      {lang === "বাংলা" && !bn && en && <p>{en}</p>}
    </>
  );
}
