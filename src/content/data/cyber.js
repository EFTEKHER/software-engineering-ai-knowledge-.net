const r = String.raw;
export default {
  basic: [
["What security means · Security মানে কী","Three promises: secret things stay secret, data stays correct, the service is there. Risk decides what comes first.","তিন কথা: গোপন জিনিস গোপন, data ঠিক, service চালু। কোনটা আগে, তা ঝুঁকি ঠিক করে।","A house: who has the key, are the papers genuine, does the door open for you.","বাড়ি: চাবি কার কাছে, কাগজ আসল কি না, আপনার জন্য দরজা খোলে কি না।",r`risks = [  # what, likely 1-5, damage 1-5, which promise breaks
    ("Weak admin password", 5, 5, "secrecy"),
    ("No backup of the orders", 3, 5, "available"),
    ("Old plugin with a known hole", 4, 4, "secrecy"),
    ("Price can be changed in the browser", 3, 4, "correct"),
    ("Logo loads slowly", 4, 1, "available"),
]
def level(score): return "NOW" if score >= 15 else "this month" if score >= 8 else "later"

for what, likely, damage, promise in sorted(risks, key=lambda r: -r[1] * r[2]):
    score = likely * damage
    print(f"{score:>3}  {level(score):<11} {what:<36} {promise}")`,"Protecting everything equally. Then the cash box has the same lock as the broom cupboard.","সব সমান পাহারা দেওয়া। তখন cash box আর ঝাড়ুর আলমারির তালা এক।","What does an ethical hacker do?","Ethical hacker কী করে?","Looks for holes with written permission, tells the owner, helps to close them. Without permission it is a crime, also \"just to look\".","লিখিত অনুমতি নিয়ে ফাঁক খোঁজে, মালিককে জানায়, বন্ধ করতে সাহায্য করে। অনুমতি ছাড়া অপরাধ, \"শুধু দেখছিলাম\" হলেও।",{}],
["Linux: who may do what · Linux: কে কী পারে","Every file has an owner, a group and rights. Every program runs as a user. Give as little as possible.","প্রতি file-এর মালিক, group আর অধিকার আছে। প্রতি program কোনো user হয়ে চলে। যত কম পারেন দিন।","A hotel: guest, cleaner, manager. Each key opens only what is needed.","Hotel: অতিথি, পরিচ্ছন্নতাকর্মী, manager। প্রতি চাবি শুধু দরকারি দরজা খোলে।",r`id
mkdir -p shop
echo "db=secret" > shop/password.txt
echo "open 9-21" > shop/hours.txt
chmod 600 shop/password.txt
chmod 644 shop/hours.txt
stat -c '%A %U %n' shop/*
su asha -c "cat shop/hours.txt"
su asha -c "cat shop/password.txt"
find shop -perm -o+w
chmod o+w shop/hours.txt
find shop -perm -o+w
awk -F: '$3 == 0 {print "admin:", $1}' /etc/passwd`,"chmod 777 because \"then it works\". Now everybody can change the file.","\"তাহলে চলে\" বলে chmod 777। এখন সবাই file বদলাতে পারে।","What is Kali Linux?","Kali Linux কী?","A normal Debian Linux with hundreds of security tools already packed. It is for testing, not for daily work.","সাধারণ Debian Linux, সাথে শত শত security tool। Test-এর জন্য, রোজকার কাজের জন্য নয়।",{"lang": "bash", "noTry": 1, "note": ["Free ways to get Linux: WSL on Windows (wsl --install -d kali-linux), VirtualBox, or docker run -it kalilinux/kali-rolling", "Linux পাওয়ার বিনা পয়সার পথ: Windows-এ WSL (wsl --install -d kali-linux), VirtualBox, বা docker run -it kalilinux/kali-rolling"], "check": "from sec_lab import *\nscript()"}],
["Networks: addresses, ports, names · Network: ঠিকানা, port, নাম","A server is a house with 65535 doors. Behind an open door a program is listening. Fewer open doors, fewer worries.","Server হলো 65535 দরজার বাড়ি। খোলা দরজার পেছনে কোনো program শুনছে। যত কম খোলা, তত কম চিন্তা।","A shopping centre: one address, many doors with numbers.","Shopping centre: এক ঠিকানা, number-ওয়ালা অনেক দরজা।",r`import ipaddress, socket, threading

def server(host):
    s = socket.create_server((host, 0))                    # 0: take any free door
    def answer():
        while True:
            c, _ = s.accept()
            c.sendall(b"hello, who are you?"); c.close()
    threading.Thread(target=answer, daemon=True).start()
    return s.getsockname()[1]

def knock(host, port):
    try:
        with socket.create_connection((host, port), timeout=1) as c:
            return "open: " + c.recv(100).decode()
    except ConnectionRefusedError:
        return "closed"

port = server("127.0.0.1")
print("our server    ", knock("127.0.0.1", port))
free = socket.create_server(("127.0.0.1", 0)); nobody = free.getsockname()[1]; free.close()
print("nobody there  ", knock("127.0.0.1", nobody))

net = ipaddress.ip_network("192.168.10.0/24")
print(net.num_addresses, "addresses, from", net[0], "to", net[-1])
for a in ["192.168.10.77", "10.0.0.5", "8.8.8.8", "127.0.0.1"]:
    ip = ipaddress.ip_address(a)
    print(f"{a:<15} in our net: {ip in net!s:<6} private: {ip.is_private}")`,"Letting a database listen on 0.0.0.0. That means \"everybody may knock\". 127.0.0.1 is only for this computer.","Database-কে 0.0.0.0-তে শোনানো। মানে \"যে কেউ টোকা দিতে পারে\"। 127.0.0.1 শুধু এই computer-এর জন্য।","Which ports should I know?","কোন port জানা দরকার?","22 SSH, 53 DNS, 80 HTTP, 443 HTTPS, 3306 MySQL, 5432 PostgreSQL, 6379 Redis, 3389 Remote Desktop.","22 SSH, 53 DNS, 80 HTTP, 443 HTTPS, 3306 MySQL, 5432 PostgreSQL, 6379 Redis, 3389 Remote Desktop।",{}],
["Nmap in your own lab · নিজের lab-এ nmap","Nmap shows which doors are open and which program stands behind them. Scan only what is yours or what you have in writing.","Nmap দেখায় কোন দরজা খোলা আর পেছনে কোন program। শুধু নিজের জিনিস বা লিখিত অনুমতির জিনিস scan করুন।","Walking around your own house in the evening and trying all the doors.","সন্ধ্যায় নিজের বাড়ি ঘুরে সব দরজা টেনে দেখা।",r`# a closed network of our own, without a way to the internet
docker network create --internal lab
docker run -d --name shop.lab  --network lab nginx:alpine
docker run -d --name db.lab    --network lab -e POSTGRES_PASSWORD=x postgres:17-alpine
docker run -d --name cache.lab --network lab redis:7-alpine redis-server --protected-mode no
docker run -it --network lab --cap-add NET_RAW kalilinux/kali-rolling
# inside Kali: apt update && apt install nmap

nmap -sn 172.19.0.0/24         # who is there?
nmap shop.lab                  # the 1000 most used doors
nmap -p- -sV shop.lab          # all doors, and which program answers
nmap -p 5432,6379 -sV db.lab cache.lab`,"Trying it on a stranger's website \"for practice\". That is illegal in most countries, in Bangladesh too. Practise in a closed lab.","Practice-এর জন্য অচেনা website-এ চালানো। বেশিরভাগ দেশে, বাংলাদেশেও, বেআইনি। বন্ধ lab-এ অনুশীলন করুন।","Where can I practise legally?","আইনত কোথায় অনুশীলন করব?","Your own docker network as here, OWASP Juice Shop, TryHackMe, Hack The Box. They exist for this.","এখানকার মতো নিজের docker network, OWASP Juice Shop, TryHackMe, Hack The Box। এগুলো এর জন্যই।",{"lang": "bash", "noTry": 1, "check": "from sec_lab import *\nkali(\"nmap -sn 172.19.0.0/24\", \"nmap shop.lab\", \"nmap -p- -sV shop.lab\", \"nmap -p 5432,6379 -sV db.lab cache.lab\", targets=[(\"shop.lab\", \"nginx:alpine\"), (\"db.lab\", \"-e POSTGRES_PASSWORD=x postgres:17-alpine\"), (\"cache.lab\", \"redis:7-alpine redis-server --protected-mode no\")], wait=4, drop=r\"^(Starting|Service detection|MAC|rDNS|Please|Host is up|SF|1 service unrec)|Nmap done\")"}],
["Passwords: how long do they hold? · Password: কতদিন টেকে?","Length beats special signs. The server stores only a slow fingerprint, never the password.","বিশেষ চিহ্নের চেয়ে দৈর্ঘ্য বড়। Server শুধু ধীর আঙুলছাপ রাখে, password কখনো নয়।","A lock with 4 wheels or with 14. Each wheel makes the thief's night ten times longer.","4 চাকার তালা, না 14 চাকার। প্রতি চাকা চোরের রাত দশ গুণ লম্বা করে।",r`import hashlib, math, time
from argon2 import PasswordHasher
from argon2.exceptions import VerifyMismatchError

def bits(password):                                     # only for passwords made by chance
    size = sum(n for test, n in [(str.islower, 26), (str.isupper, 26), (str.isdigit, 10), (lambda c: not c.isalnum(), 33)] if any(map(test, password)))
    return len(password) * math.log2(size)

def words(seconds):
    for name, s in [("years", 31_536_000), ("days", 86400), ("hours", 3600), ("seconds", 1)]:
        if seconds >= s: return f"{seconds / s:,.0f} {name}" if seconds / s < 1e6 else "millions of years"
    return "at once"

FAST, SLOW = 1e10, 1e3                                  # guesses per second: SHA-256 on graphics cards, Argon2
print(f"{'':<22}{'SHA-256':>20}{'Argon2':>20}")
for p in ["dhaka1", "K7#mq2Zx", "k7qm2zxw9rtb", "river-lamp-otter-cloud-92"]:
    print(f"{p:<22}{words(2 ** bits(p) / 2 / FAST):>20}{words(2 ** bits(p) / 2 / SLOW):>20}")

ph = PasswordHasher()                                   # what your server should do
stored = ph.hash("river-lamp-otter-cloud-92")
print(stored[:30], "...", ph.verify(stored, "river-lamp-otter-cloud-92"))
print("same password, same text?", ph.hash("x") == ph.hash("x"))
try: ph.verify(stored, "river")
except VerifyMismatchError: print("wrong password")

leaked = {hashlib.sha1(p.encode()).hexdigest() for p in ["123456", "password", "dhaka123"]}   # real list: haveibeenpwned.com
print("already known to thieves:", hashlib.sha1(b"dhaka123").hexdigest() in leaked)`,"Storing SHA-256 of the password. That is fast, and fast is good for the thief.","Password-এর SHA-256 রাখা। এটা দ্রুত, আর দ্রুত মানে চোরের সুবিধা।","What should I do for myself?","নিজের জন্য কী করব?","A password manager, another password everywhere, and passkeys or an authenticator app where possible.","Password manager, সব জায়গায় আলাদা password, আর যেখানে সম্ভব passkey বা authenticator app।",{"check": "from sec_lab import *\npython()"}],
  ],
  mid: [
["Encryption and signatures · Encryption ও signature","Encryption hides, a signature proves who wrote it and that nobody changed it. Never invent your own.","Encryption লুকায়, signature প্রমাণ করে কে লিখেছে আর কেউ বদলায়নি। নিজে কখনো বানাবেন না।","A closed envelope, and a seal of wax with your ring.","বন্ধ খাম, আর আপনার আংটির মোমের সিল।",r`import os
from cryptography.exceptions import InvalidSignature, InvalidTag
from cryptography.hazmat.primitives.asymmetric.ed25519 import Ed25519PrivateKey
from cryptography.hazmat.primitives.asymmetric.x25519 import X25519PrivateKey
from cryptography.hazmat.primitives.ciphers.aead import AESGCM

# 1 One key: hide a bank number in the database
key = AESGCM.generate_key(256)                          # belongs into a key vault, not into the code
nonce = os.urandom(12)                                  # new for each message, need not be secret
box = AESGCM(key).encrypt(nonce, "Asha: 0123-4567".encode(), b"customer 7")
print(len(box), "bytes that say nothing")
print(AESGCM(key).decrypt(nonce, box, b"customer 7").decode())
for name, data, owner in [("one byte changed", bytes([box[0] ^ 1]) + box[1:], b"customer 7"), ("moved to another customer", box, b"customer 8")]:
    try: AESGCM(key).decrypt(nonce, data, owner)
    except InvalidTag: print(name, "-> refused")

# 2 A pair of keys: sign an order
mine = Ed25519PrivateKey.generate()
order = b"pay 500 taka to Babul"
seal = mine.sign(order)
mine.public_key().verify(seal, order)
print("signature is right")
try: mine.public_key().verify(seal, b"pay 900 taka to Babul")
except InvalidSignature: print("somebody changed the order")

# 3 Two strangers agree on a secret while everybody listens (this is inside HTTPS)
a, b = X25519PrivateKey.generate(), X25519PrivateKey.generate()
print("both have the same secret:", a.exchange(b.public_key()) == b.exchange(a.public_key()))`,"Keeping the key next to the locked data in the same database.","তালাবদ্ধ data-র পাশেই একই database-এ চাবি রাখা।","One key or two?","এক চাবি, না দুই?","One shared key is fast and good for data. A key pair is good for strangers: the public one everybody may know.","এক গোপন চাবি দ্রুত, data-র জন্য ভালো। চাবির জোড়া অচেনাদের জন্য: public-টা সবাই জানতে পারে।",{"check": "from sec_lab import *\npython()"}],
["HTTPS and certificates, checked · HTTPS ও certificate যাচাই","HTTPS hides the traffic and proves who the server is. Old versions of it are broken, so switch them off.","HTTPS traffic লুকায় আর server-এর পরিচয় প্রমাণ করে। পুরোনো version ভাঙা, তাই বন্ধ করুন।","A tunnel with a guard who checks the passport at the entrance.","প্রবেশপথে passport দেখা পাহারাদারসহ সুড়ঙ্গ।",r`# === old.conf
server {
  listen 443 ssl;
  server_name shop.lab;
  root /usr/share/nginx/html;
  ssl_certificate /etc/nginx/tls/shop.crt;
  ssl_certificate_key /etc/nginx/tls/shop.key;
  ssl_protocols TLSv1.2 TLSv1.3;
  ssl_ciphers ALL:@SECLEVEL=0;                      # everything, also weak ones
}
# === good.conf
server {
  listen 80;
  return 301 https://$host$request_uri;
}
server {
  listen 443 ssl;
  http2 on;
  server_name shop.lab;
  root /usr/share/nginx/html;
  ssl_certificate /etc/nginx/tls/shop.crt;
  ssl_certificate_key /etc/nginx/tls/shop.key;
  ssl_protocols TLSv1.2 TLSv1.3;
  ssl_ciphers ECDHE+AESGCM:ECDHE+CHACHA20;
  add_header Strict-Transport-Security "max-age=31536000" always;
}
# === main.sh
sslscan --no-colour shop.lab
openssl s_client -connect shop.lab:443 -CAfile ca.crt </dev/null`,"verify=False or curl -k \"because of the error\". Then anybody in the middle can read along.","Error এড়াতে verify=False বা curl -k। তখন মাঝের যে কেউ পড়তে পারে।","Where do I get a certificate?","Certificate কোথায় পাব?","From Let's Encrypt for free. Caddy, Traefik or certbot fetch and renew it by themselves.","Let's Encrypt থেকে বিনা পয়সায়। Caddy, Traefik বা certbot নিজেরাই আনে আর নবায়ন করে।",{"lang": "bash", "noTry": 1, "check": "from sec_lab import *\ntls()"}],
["Input is never a command · Input কখনো command নয়","SQL injection, shell injection and XSS are one and the same mistake: foreign text becomes part of a command.","SQL injection, shell injection আর XSS একই ভুল: বাইরের লেখা command-এর অংশ হয়ে যায়।","You dictate a letter: \"Dear Asha, and give him the money\". The secretary really hands over the money.","চিঠি বলছেন: \"প্রিয় Asha, আর ওকে টাকা দাও\"। Secretary সত্যি টাকা দিয়ে দিলেন।",r`import html, sqlite3, subprocess, sys

db = sqlite3.connect(":memory:")
db.executescript("CREATE TABLE users(name, secret); INSERT INTO users VALUES('asha','A1'),('babul','B2');")
text = "x' OR '1'='1"                                    # what a visitor typed

print("glued:   ", db.execute(f"SELECT name FROM users WHERE name = '{text}'").fetchall())      # wrong
print("separate:", db.execute("SELECT name FROM users WHERE name = ?", (text,)).fetchall())      # right

# The name of a column cannot be a parameter: take it from a list
ORDER = {"name": "name", "newest": "rowid DESC"}
def users(sort): return db.execute(f"SELECT name FROM users ORDER BY {ORDER.get(sort, 'name')}").fetchall()
print(users("newest"), users("name; DROP TABLE users"))

# Programs: hand over a list, no shell in between
name = "report.txt; echo I was here"
show = "import sys; print('file name:', sys.argv[1])"
print(subprocess.run([sys.executable, "-c", show, name], capture_output=True, text=True).stdout.strip())

# HTML: escape at the moment of printing
comment = "<script>alert(1)</script> nice shop"
print("<p>" + html.escape(comment) + "</p>")

def search(q: str, limit: str):                          # and check what you expect, at the door
    if not (1 <= len(q) <= 50) or not limit.isdigit() or not 1 <= int(limit) <= 100: return "400 bad request"
    return "ok"
print(search("rice", "10"), "|", search("rice", "10 UNION SELECT"), "|", search("", "5"))`,"Cleaning the text with replace. There are more tricks than you have ideas.","replace দিয়ে লেখা পরিষ্কার করা। আপনার বুদ্ধির চেয়ে কৌশল বেশি।","Does an ORM protect me?","ORM কি আমাকে বাঁচায়?","Yes, as long as you do not glue texts together inside raw queries.","হ্যাঁ, যতক্ষণ raw query-তে লেখা জোড়া না দেন।",{}],
["Rights, CSRF, SSRF, uploads · অধিকার, CSRF, SSRF, upload","Four doors that scanners do not see. The most common hole of all today: nobody asks whether this data is yours.","চার দরজা যা scanner দেখে না। আজ সবচেয়ে সাধারণ ফাঁক: data আপনার কি না কেউ জিজ্ঞেস করে না।","The cloakroom hands out coat 15 because you say \"15\", without looking at your ticket.","Cloakroom টিকিট না দেখেই 15 নম্বর কোট দেয়, কারণ আপনি বললেন \"15\"।",r`import hmac, ipaddress, pathlib, secrets, socket
from urllib.parse import urlsplit

# 1 Whose is it? Ask in one place, deny by default
invoices = {1: "asha", 2: "babul"}
def invoice(user, number):
    owner = invoices.get(number)
    return f"200 invoice {number}" if owner and (owner == user["name"] or user["role"] == "accountant") else "404"
print([invoice({"name": "asha", "role": "customer"}, n) for n in (1, 2, 3)], invoice({"name": "x", "role": "accountant"}, 2))

# 2 CSRF: does this form come from our page?
session = {"token": secrets.token_urlsafe(32)}
def transfer(form): return "ok" if hmac.compare_digest(form.get("token", ""), session["token"]) else "419 open the page again"
print(transfer({"to": "babul", "token": session["token"]}), "|", transfer({"to": "thief"}))

# 3 SSRF: look at the address that the name really leads to
NAMES = {"cdn.example": "93.184.215.14", "nice.example": "127.0.0.1"}
def may_fetch(url, lookup=lambda h: NAMES.get(h, h)):
    u = urlsplit(url)
    if u.scheme != "https" or u.port not in (None, 443): return False
    try: ip = ipaddress.ip_address(lookup(u.hostname or ""))
    except ValueError: return False
    return ip.is_global
for u in ["https://cdn.example/a.png", "https://nice.example/", "http://cdn.example/", "https://169.254.169.254/latest"]: print(f"{u:<34}", may_fetch(u))

# 4 Upload: look into the file, give it a new name, store it outside the website
KINDS = {b"\x89PNG\r\n\x1a\n": ".png", b"\xff\xd8\xff": ".jpg", b"%PDF-": ".pdf"}
def save(name, data, folder=pathlib.Path("/srv/uploads")):
    if len(data) > 5_000_000: return "too big"
    end = next((e for start, e in KINDS.items() if data.startswith(start)), None)
    return folder / (secrets.token_hex(4) + end) if end else "only pictures and PDF"
print(save("../../index.php", b"<?php echo 1;"), "|", save("me.png", b"\x89PNG\r\n\x1a\n...").suffix)`,"Relying on long random ids. They stand in links, logs and screenshots.","লম্বা random id-র ভরসা। এগুলো link, log আর screenshot-এ থাকে।","What is SSRF?","SSRF কী?","Your server is talked into opening an address for somebody else, for example the inner admin page.","কেউ আপনার server দিয়ে নিজের জন্য ঠিকানা খোলায়, যেমন ভেতরের admin পাতা।",{}],
["Scan your own website · নিজের website scan","Nikto and WhatWeb look at a website like a stranger would. You fix what they find and scan again.","Nikto আর WhatWeb অচেনা মানুষের চোখে website দেখে। যা পায় ঠিক করুন, আবার scan করুন।","A friend walks around your car before the technical inspection.","গাড়ির পরীক্ষার আগে বন্ধু চারদিক ঘুরে দেখে।",r`# === before.conf
server {
  listen 80;
  root /usr/share/nginx/html;
  autoindex on;                                   # shows all files of a folder
}
# === after.conf
server_tokens off;
server {
  listen 80;
  root /usr/share/nginx/html;
  location ~ /\.|\.(bak|sql|env)$ { return 404; }
  add_header Content-Security-Policy "default-src 'self'; frame-ancestors 'none'" always;
  add_header X-Content-Type-Options nosniff always;
  add_header X-Frame-Options DENY always;
  add_header Referrer-Policy strict-origin-when-cross-origin always;
  add_header Permissions-Policy "camera=(), microphone=()" always;
  add_header Strict-Transport-Security "max-age=31536000" always;
}
# === main.sh
whatweb http://shop.lab
curl http://shop.lab/backup/
nikto -h http://shop.lab`,"Believing \"0 findings\" means \"safe\". A scanner knows known mistakes, not your business rules.","\"0 findings\" মানেই \"নিরাপদ\" ভাবা। Scanner জানা ভুল চেনে, আপনার ব্যবসার নিয়ম নয়।","Which tool looks deeper?","আরও গভীরে কোন tool দেখে?","OWASP ZAP and Burp Suite. They stand between browser and site and show each request.","OWASP ZAP আর Burp Suite। Browser আর site-এর মাঝে দাঁড়িয়ে প্রতি request দেখায়।",{"lang": "bash", "noTry": 1, "check": "from sec_lab import *\nweb_scan()"}],
["See the traffic · Traffic দেখা","tshark (Wireshark on the command line) shows what really goes over the line. With HTTP everything is readable, with HTTPS only the name.","tshark (command line-এর Wireshark) দেখায় লাইনে আসলে কী যায়। HTTP-তে সব পড়া যায়, HTTPS-এ শুধু নাম।","A postcard and a sealed letter. The postman can read one of them.","Postcard আর বন্ধ খাম। ডাকপিয়ন একটা পড়তে পারে।",r`# record only our own two test calls
tshark -i eth0 -w calls.pcap -a duration:6 host shop.lab &
sleep 2
curl -s -u asha:my-password http://shop.lab/
curl -s --cacert ca.crt -u asha:my-password https://shop.lab/
wait

tshark -r calls.pcap -Y http.request -T fields -e http.host -e http.request.uri -e http.authbasic
tshark -r calls.pcap -Y tls.handshake.type==1 -T fields -e tls.handshake.extensions_server_name
tshark -r calls.pcap -Y 'http contains "Basic"' | wc -l
tshark -r calls.pcap -q -z conv,tcp`,"Listening in a café or office network. Listen only to your own machines.","Café বা অফিসের network-এ শোনা। শুধু নিজের machine-এর কথা শুনুন।","What do defenders use it for?","রক্ষকরা এটা দিয়ে কী করে?","To see why something is slow, which device talks to a strange address, and whether a password goes out unprotected.","কেন ধীর, কোন device অচেনা ঠিকানায় কথা বলে, আর password খোলা যায় কি না দেখতে।",{"lang": "bash", "noTry": 1, "check": "from sec_lab import *\ntraffic()"}],
  ],
  adv: [
["Reading logs like a detective · গোয়েন্দার মতো log পড়া","Every visit leaves a line. Rules turn thousands of lines into three alarms that are worth reading.","প্রতি visit এক লাইন রাখে। Rule হাজার লাইনকে তিনটা দরকারি alarm বানায়।","The guard's book at the gate. One wrong key is normal. Twenty in one minute is not.","গেটের পাহারাদারের খাতা। একবার ভুল চাবি স্বাভাবিক। এক মিনিটে বিশবার নয়।",r`import re
from collections import defaultdict, deque

LOG = [f"10:00:{s:02d} 203.0.113.9 POST /login 401 user=admin" for s in range(0, 40, 4)]
LOG += ["10:00:41 203.0.113.9 POST /login 200 user=admin", "10:00:50 198.51.100.7 GET /menu 200 user=-", "10:01:02 198.51.100.7 POST /login 401 user=asha",
        "10:01:09 198.51.100.7 POST /login 200 user=asha", "10:02:00 192.0.2.4 GET /.env 404 user=-", "10:02:01 192.0.2.4 GET /backup.sql 404 user=-", "10:02:02 192.0.2.4 GET /wp-admin 404 user=-"]
LINE = re.compile(r"(\d+):(\d+):(\d+) (\S+) (\S+) (\S+) (\d+) user=(\S+)")

def events(lines):
    for l in lines:
        if m := LINE.match(l): yield {"t": int(m[1]) * 3600 + int(m[2]) * 60 + int(m[3]), "ip": m[4], "path": m[6], "code": int(m[7]), "user": m[8], "at": l[:8]}

def detect(evts):
    failed, strange = defaultdict(deque), defaultdict(set)
    for e in evts:
        if e["path"] == "/login":
            q = failed[e["ip"]]
            while q and e["t"] - q[0] > 60: q.popleft()                          # only the last minute counts
            if e["code"] == 401:
                q.append(e["t"])
                if len(q) == 8: yield "medium", e, f"8 wrong passwords in a minute for {e['user']}"
            elif len(q) >= 5: yield "HIGH", e, f"login as {e['user']} worked after {len(q)} wrong ones"
        if e["code"] == 404 and re.search(r"\.env|\.sql|wp-admin|\.git", e["path"]):
            strange[e["ip"]].add(e["path"])
            if len(strange[e["ip"]]) == 3: yield "low", e, "looks for forgotten files"

for level, e, text in detect(events(LOG)): print(f"{level:<7} {e['at']} {e['ip']:<13} {text}")
print(len(LOG), "lines read")`,"An alarm for every small thing. After a week nobody looks any more.","প্রতি ছোট জিনিসে alarm। এক সপ্তাহ পরে কেউ আর দেখে না।","What is a SIEM?","SIEM কী?","A program that collects the logs of all systems and applies such rules: Wazuh, Elastic, Splunk, Microsoft Sentinel.","সব system-এর log জড়ো করে এমন rule চালানো program: Wazuh, Elastic, Splunk, Microsoft Sentinel।",{}],
["Harden a Linux server · Linux server শক্ত করা","Switch off what is not needed, update, a firewall that denies by default, and Lynis as an examiner.","যা লাগে না বন্ধ, update, default-এ না বলা firewall, আর পরীক্ষক হিসেবে Lynis।","Before a journey: windows shut, gas off, one lamp on.","যাত্রার আগে: জানালা বন্ধ, গ্যাস বন্ধ, একটা বাতি জ্বালানো।",r`# === sshd_lab.conf
PermitRootLogin no
PasswordAuthentication no
KbdInteractiveAuthentication no
MaxAuthTries 3
AllowUsers asha
X11Forwarding no
# === firewall.nft
flush ruleset
table inet wall {
  chain in {
    type filter hook input priority 0; policy drop;
    iif lo accept
    ct state established,related accept
    tcp dport 22 ip saddr 192.168.10.0/24 accept
    tcp dport { 80, 443 } accept
    icmp type echo-request limit rate 5/second accept
    limit rate 6/minute log prefix "refused: "
  }
}
# === main.sh
nft -f firewall.nft                        # the wall stands
nft list chain inet wall in | grep policy
lynis audit system --quick`,"Closing the SSH port in the firewall while you are connected by SSH. Allow your own way first.","SSH দিয়ে ঢুকে firewall-এ SSH port বন্ধ করা। আগে নিজের পথ খুলুন।","Which three things help most?","কোন তিন জিনিস সবচেয়ে কাজে লাগে?","Automatic updates, SSH only with keys, and no service that is reachable without need.","Automatic update, শুধু key দিয়ে SSH, আর অকারণে পৌঁছানো যায় এমন service না রাখা।",{"lang": "bash", "noTry": 1, "check": "from sec_lab import *\nhardening()"}],
["Find secrets and holes in code · Code-এ গোপন জিনিস ও ফাঁক খোঁজা","Three scanners for each push: passwords in the history, dangerous lines, and packages with known holes.","প্রতি push-এ তিন scanner: history-তে password, বিপজ্জনক লাইন, আর জানা ফাঁকওয়ালা package।","Customs with three machines: metal, drugs, papers.","তিন machine-ওয়ালা customs: ধাতু, মাদক, কাগজ।",r`# === app.py
import subprocess, yaml, hashlib

def ping(host):
    return subprocess.run("ping -c1 " + host, shell=True)

def load(text):
    return yaml.load(text)

def store(password):
    return hashlib.md5(password.encode()).hexdigest()
# === requirements.txt
jinja2==2.10
flask==3.1.3
# === main.sh
git init -q && git add . && git commit -qm "first version"
git rm -q --cached settings.py && rm settings.py && git commit -qm "password removed"
gitleaks git --redact -v
bandit -q -r app.py
pip-audit -r requirements.txt`,"Deleting the password in a new commit. The old commit still has it. Change the password, that is the only cure.","নতুন commit-এ password মোছা। পুরোনো commit-এ তা আছেই। Password বদলান, এটাই একমাত্র ওষুধ।","How do I prevent it from the start?","শুরু থেকেই ঠেকাব কীভাবে?","gitleaks as a pre-commit hook, and secret scanning with push protection on GitHub.","gitleaks pre-commit hook হিসেবে, আর GitHub-এ push protection-সহ secret scanning।",{"lang": "bash", "noTry": 1, "check": "from sec_lab import *\ncode_scan()"}],
["Notice changed files · বদলানো file ধরা","Take a fingerprint of every important file. Who changes one later, is noticed. YARA looks for known patterns.","প্রতি জরুরি file-এর আঙুলছাপ নিন। পরে কেউ বদলালে ধরা পড়ে। YARA জানা নকশা খোঁজে।","Photos of a flat before the holiday. Coming home, you compare.","ছুটির আগে ফ্ল্যাটের ছবি। ফিরে মিলিয়ে দেখা।",r`# === rules.yar
rule Test_Page_That_Runs_Commands
{
  meta:
    text = "a web page that hands its input to the system"
  strings:
    $input = /\$_(GET|POST|REQUEST)\[/
    $run   = /\b(system|shell_exec|passthru)\s*\(/
  condition:
    filesize < 100KB and $input and $run
}
# === main.sh
mkdir -p site && echo '<h1>Shop</h1>' > site/index.php && echo 'ok' > site/hours.txt
find site -type f -exec sha256sum {} + | sort -k2 > known-good.txt       # store this on another machine

echo '<h1>Shop</h1> <!-- changed -->' > site/index.php                    # somebody was here
echo 'pattern for our test: system( and $_GET[' > site/new.php
rm site/hours.txt

sha256sum --quiet -c known-good.txt
find site -type f -exec sha256sum {} + | sort -k2 | comm -13 known-good.txt - | cut -c67-
yara -m rules.yar site -r`,"Keeping the fingerprints on the same server. The intruder simply makes new ones. Keep them elsewhere.","একই server-এ আঙুলছাপ রাখা। অনুপ্রবেশকারী নতুন বানিয়ে নেয়। অন্য জায়গায় রাখুন।","Does this replace an antivirus?","এটা কি antivirus-এর বদলি?","No, it completes it. Antivirus knows the bad, this knows the good and reports everything else.","না, পূরণ করে। Antivirus খারাপ চেনে, এটা ভালো চেনে আর বাকি সব জানায়।",{"lang": "bash", "noTry": 1, "check": "from sec_lab import *\nintegrity()"}],
["An AI agent as a guard · পাহারাদার AI agent","The agent reads alarms, looks things up with tools and writes a proposal. A human being presses the button.","Agent alarm পড়ে, tool দিয়ে খোঁজ নেয়, প্রস্তাব লেখে। Button চাপে মানুষ।","A young colleague on night duty. He may read everything and wake you, but not pull out the main plug.","রাতের duty-তে নতুন সহকর্মী। সব পড়তে পারে, আপনাকে জাগাতে পারে, কিন্তু main plug টানতে পারে না।",r`import json

LOGINS = {"203.0.113.9": {"wrong": 48, "right": 1, "users": ["admin"]}, "10.0.0.8": {"wrong": 9, "right": 1, "users": ["asha"]}}
KNOWN = {"10.0.0.8": "office, printer room"}

TOOLS = {  # everything here only reads
    "login_history": lambda ip: LOGINS.get(ip, {}),
    "who_is": lambda ip: KNOWN.get(ip, "unknown, outside"),
}
NEEDS_HUMAN = {"block_ip", "lock_account"}

def think(alarm, seen):                                              # a real model: messages in, next step out
    if "login_history" not in seen: return {"tool": "login_history", "ip": alarm["ip"]}
    if "who_is" not in seen: return {"tool": "who_is", "ip": alarm["ip"]}
    inside = seen["who_is"].startswith("office")
    return {"done": {"level": "low" if inside else "high", "why": f"{seen['login_history']['wrong']} wrong logins, then one right, from: {seen['who_is']}",
                     "propose": [] if inside else [{"action": "block_ip", "ip": alarm["ip"]}, {"action": "lock_account", "user": seen["login_history"]["users"][0]}]}}

def run(alarm, max_steps=5):
    seen = {}
    for step in range(max_steps):
        t = think(alarm, seen)
        if "done" in t: return t["done"]
        if t["tool"] not in TOOLS: raise PermissionError(t["tool"])  # also when the model invents a tool
        seen[t["tool"]] = TOOLS[t["tool"]](t["ip"])
        print("  looked at", t["tool"], "->", json.dumps(seen[t["tool"]]))
    return {"level": "high", "why": "no result after 5 steps", "propose": []}

for ip in LOGINS:
    print("ALARM", ip); r = run({"ip": ip}); print("  ", r["level"], "|", r["why"])
    for p in r["propose"]:
        assert p["action"] in NEEDS_HUMAN
        print("   waits for a human:", json.dumps(p))`,"Giving the agent the right to block. A clever attacker then makes it block your own customers.","Agent-কে block করার অধিকার দেওয়া। চালাক আক্রমণকারী তখন তাকে দিয়ে আপনার customer-দের block করায়।","And agents that attack?","আর আক্রমণ করা agent?","Security companies test customers with them, with contract and fixed targets. This course teaches the defending side. It works for every company and needs no exceptions.","Security company চুক্তি আর নির্দিষ্ট target নিয়ে customer-কে test করে। এই course রক্ষার দিক শেখায়। এটা সব company-তে লাগে।",{"note": ["think() stands in for the language model, so the lesson runs without a key. The loop, the tools and the limits stay the same with a real model.", "think() ভাষা model-এর বদলি, তাই key ছাড়াই চলে। আসল model-এও loop, tool আর সীমা একই থাকে।"], "check": "from sec_lab import *\npython()"}],
  ],
  job: [
["The rules of a pentest, and the report · Pentest-এর নিয়ম ও report","Written permission, a fixed scope, a contact, then test. The report is the product you are paid for.","লিখিত অনুমতি, নির্দিষ্ট সীমা, যোগাযোগের মানুষ, তারপর test। টাকা পান report-এর জন্য।","A doctor: consent, examination, clear words, a prescription.","ডাক্তার: সম্মতি, পরীক্ষা, পরিষ্কার কথা, prescription।",r`import datetime as dt, ipaddress, math

SCOPE = {"company": "Our Little Shop Ltd", "signed": True, "from": dt.date(2026, 12, 1), "to": dt.date(2026, 12, 31),
         "targets": ["192.168.56.0/24"], "never": ["192.168.56.10"], "call": "+880 1..., day and night"}

def may_test(ip, day):
    a = ipaddress.ip_address(ip)
    return (SCOPE["signed"] and SCOPE["from"] <= day <= SCOPE["to"] and ip not in SCOPE["never"]
            and any(a in ipaddress.ip_network(t) for t in SCOPE["targets"]))
for ip, day in [("192.168.56.20", (2026, 12, 24)), ("192.168.56.10", (2026, 12, 24)), ("8.8.8.8", (2026, 12, 24)), ("192.168.56.20", (2027, 1, 2))]:
    print(ip, day, "->", "go" if may_test(ip, dt.date(*day)) else "STOP")

def cvss(AV, AC, PR, UI, S, C, I, A):                                 # CVSS 3.1, the formula from first.org
    v = {"AV": {"N": .85, "A": .62, "L": .55, "P": .2}[AV], "AC": {"L": .77, "H": .44}[AC], "UI": {"N": .85, "R": .62}[UI],
         "PR": {"N": .85, "L": .68 if S == "C" else .62, "H": .5 if S == "C" else .27}[PR]}
    w = {"H": .56, "L": .22, "N": 0}
    iss = 1 - (1 - w[C]) * (1 - w[I]) * (1 - w[A])
    impact = 7.52 * (iss - .029) - 3.25 * (iss - .02) ** 15 if S == "C" else 6.42 * iss
    if impact <= 0: return 0.0
    total = impact + 8.22 * v["AV"] * v["AC"] * v["PR"] * v["UI"]
    return math.ceil(round(min(10, total * (1.08 if S == "C" else 1)), 5) * 10) / 10
word = lambda s: "critical" if s >= 9 else "high" if s >= 7 else "medium" if s >= 4 else "low"

for title, vector, happens, repair in [
    ("Database without password reachable", "N L N N U H H H", "Anybody in the network reads and changes all orders", "Inner network, password"),
    ("Comments can hold scripts", "N L N R C L L N", "A visitor can act in the name of another one", "Escape when printing, CSP"),
    ("Server shows its version", "N H N N U L N N", "Makes the next step a little easier", "server_tokens off")]:
    s = cvss(*vector.split())
    print(f"\n{s} {word(s)}: {title}\n  What can happen: {happens}\n  Repair: {repair}")`,"\"XSS found on page 3\" and nothing else. The customer needs: what can happen, how bad, how to repair.","শুধু \"XSS found on page 3\"। Customer-এর দরকার: কী হতে পারে, কত খারাপ, কীভাবে সারাব।","What if I find something by chance, without an order?","Order ছাড়া হঠাৎ কিছু পেলে?","Stop, do not try further, look for security.txt or a bug bounty page, report politely, publish nothing.","থামুন, আর চেষ্টা নয়, security.txt বা bug bounty পাতা খুঁজুন, ভদ্রভাবে জানান, কিছু প্রকাশ করবেন না।",{}],
["Project: audit a small shop · Project: ছোট দোকানের audit","You get a shop full of typical mistakes. Your own tool checks website, doors and files and writes the report.","চেনা ভুলে ভরা এক দোকান পাবেন। আপনার নিজের tool website, দরজা আর file দেখে report লেখে।","A building inspector with torch, checklist and stamp.","Torch, checklist আর সিলসহ বাড়ির পরিদর্শক।",r`# === audit.py
"""Audits a small shop: its website, its open doors, its files. Read-only, and only targets from scope.json.

python audit.py before            prints the report and writes before/report.md
Exit code 1 if something "high" is found, so a pipeline can stop the release."""
import json, pathlib, re, socket, ssl, sys, urllib.error, urllib.request
from dataclasses import dataclass

@dataclass(frozen=True)
class Finding:
    level: str          # high, medium, low
    title: str
    where: str
    fix: str

ORDER = {"high": 0, "medium": 1, "low": 2}

# ---------------------------------------------------------------- the website
HEADERS = {
    "content-security-policy": ("medium", "Allow scripts only from your own site"),
    "x-content-type-options": ("low", "Send nosniff"),
    "strict-transport-security": ("medium", "Send max-age=31536000 over HTTPS"),
}
NEVER_PUBLIC = ["/.env", "/.git/config", "/backup.sql"]

def fetch(url):
    try:
        with urllib.request.urlopen(url, timeout=5) as r: return r.status, {k.lower(): v for k, v in r.headers.items()}, r.read(2000)
    except urllib.error.HTTPError as e: return e.code, {k.lower(): v for k, v in e.headers.items()}, b""

def website(base):
    _, headers, _ = fetch(base + "/")
    for name, (level, fix) in HEADERS.items():
        if name not in headers: yield Finding(level, f"Header {name} is missing", base, fix)
    if re.search(r"\d", headers.get("server", "")): yield Finding("low", f"Shows its version: {headers['server']}", base, "server_tokens off")
    for path in NEVER_PUBLIC:
        status, _, body = fetch(base + path)
        if status == 200 and body: yield Finding("high", f"{path} can be downloaded", base + path, "Remove it from the web folder and change every password in it")

# ---------------------------------------------------------------- the doors
def doors(host, allowed, to_check):
    for port in sorted(to_check):
        try: socket.create_connection((host, port), timeout=1).close()
        except OSError: continue
        if port not in allowed: yield Finding("high", f"Port {port} is open to everybody", f"{host}:{port}", "Publish only the website, keep the rest in an inner network")

# ---------------------------------------------------------------- the files
SECRET = re.compile(r"(?i)(password|secret|token|api_?key)\s*[:=]\s*[\"']?(?!\$\{)([^\s\"'}]{6,})")

def files(folder):
    for f in sorted(folder.rglob("*")):
        if not f.is_file() or f.name == "report.md" or f.stat().st_size > 200_000: continue
        text = f.read_text(errors="ignore")
        for m in SECRET.finditer(text):
            line = text[:m.start()].count("\n") + 1
            yield Finding("high", f"A {m[1].lower()} stands in the code ({m[2][:2]}***)", f"{f.relative_to(folder)}:{line}", "Read it from the environment and replace the old one")
        if f.name.startswith("compose"):
            for bad, level, title, fix in [
                ("privileged: true", "high", "Container has full power over the server", "Delete the line"),
                ("docker.sock", "high", "Container can control docker", "Delete the mount"),
                (":latest", "low", "Version of an image is not fixed", "Name a version")]:
                if bad in text: yield Finding(level, title, f.name, fix)
            if "read_only: true" not in text: yield Finding("low", "Container may change its own files", f.name, "read_only: true")

# ---------------------------------------------------------------- the report
def report(name, found):
    count = {l: sum(f.level == l for f in found) for l in ORDER}
    lines = [f"# Security report: {name}", "", ", ".join(f"{n} {l}" for l, n in count.items()), "", "| Level | Finding | Where | What to do |", "|---|---|---|---|"]
    return "\n".join(lines + [f"| {f.level} | {f.title} | {f.where} | {f.fix} |" for f in found]) + "\n"

def audit(folder):
    scope = json.loads((folder.parent / "scope.json").read_text())
    if not scope["permission"]: raise SystemExit("No written permission, no audit.")
    found = [*website(scope["website"]), *doors(scope["host"], set(scope["allowed_ports"]), scope["check_ports"]), *files(folder)]
    return sorted(set(found), key=lambda f: (ORDER[f.level], f.title))

if __name__ == "__main__":
    folder = pathlib.Path(sys.argv[1]).resolve()
    found = audit(folder)
    (folder / "report.md").write_text(report(folder.name, found))
    for f in found: print(f"{f.level:<7} {f.title}\n        {f.where}\n        -> {f.fix}")
    print(f"\n{len(found)} findings")
    sys.exit(any(f.level == "high" for f in found))
// === scope.json
{
  "permission": "Signed by the owner of the shop, valid 1 to 31 December 2026",
  "website": "http://localhost:8080",
  "host": "localhost",
  "allowed_ports": [8080],
  "check_ports": [8080, 15432, 16379]
}
# === before/compose.yaml
# On purpose full of mistakes. Only for the closed lab.
services:
  web:
    image: nginx:latest
    ports: ["8080:80"]
    privileged: true
    volumes:
      - ./site:/usr/share/nginx/html:ro
      - ./site.conf:/etc/nginx/conf.d/default.conf:ro
  db:
    image: postgres:17-alpine
    environment:
      POSTGRES_PASSWORD: "shop12345"
    ports: ["15432:5432"]
  cache:
    image: redis:7-alpine
    command: redis-server --protected-mode no
    ports: ["16379:6379"]`,"Printing the found password into the report. Reports are sent by email. Show two letters and the place.","পাওয়া password report-এ ছাপা। Report email-এ যায়। দুই অক্ষর আর জায়গা দেখান।","Why write it myself, there are finished tools?","তৈরি tool আছে, নিজে লিখব কেন?","Use both. Whoever has written a scanner himself understands the results of the big ones, and what they miss.","দুটোই নিন। যে নিজে scanner লিখেছে, সে বড়গুলোর ফল বোঝে, আর তারা কী ধরে না তাও।",{"note": ["The full project is on GitHub in samples/shop-audit.", "পুরো project GitHub-এ samples/shop-audit-এ।"], "check": "from sec_lab import *\nshop_audit(\"before\")"}],
["Project: repair and prove it · Project: সারানো ও প্রমাণ","The same shop, repaired: inner network, passwords from outside, a container that may do almost nothing. Then audit again.","একই দোকান, সারানো: ভেতরের network, বাইরে থেকে password, প্রায় কিছুই করতে না পারা container। তারপর আবার audit।","After the repair the inspector comes a second time. Only then comes the stamp.","সারানোর পরে পরিদর্শক আবার আসেন। তখনই সিল পড়ে।",r`# === after/compose.yaml
services:
  web:
    image: nginx:1.31-alpine
    ports: ["127.0.0.1:8080:8080"]          # a proxy with HTTPS stands in front
    user: nginx
    read_only: true
    cap_drop: [ALL]
    security_opt: ["no-new-privileges:true"]
    tmpfs: [/tmp]
    volumes:
      - ./site:/usr/share/nginx/html:ro
      - ./nginx.conf:/etc/nginx/nginx.conf:ro
    networks: [outside, inside]
  db:
    image: postgres:17-alpine
    environment:
      POSTGRES_PASSWORD: ${"$"}{DB_PASSWORD:?put it into the environment}
    networks: [inside]
  cache:
    image: redis:7-alpine
    command: redis-server --requirepass ${"$"}{CACHE_PASSWORD:?put it into the environment}
    networks: [inside]
networks:
  outside: {}
  inside: { internal: true }                # no way to the internet, no way in
// === after/nginx.conf
pid /tmp/nginx.pid;
events {}
http {
  include /etc/nginx/mime.types;
  client_body_temp_path /tmp/body; proxy_temp_path /tmp/proxy; fastcgi_temp_path /tmp/f; uwsgi_temp_path /tmp/u; scgi_temp_path /tmp/s;
  server_tokens off;
  server {
    listen 8080;
    root /usr/share/nginx/html;
    location ~ /\.|\.(sql|bak|env)$ { return 404; }
    add_header Content-Security-Policy "default-src 'self'; frame-ancestors 'none'" always;
    add_header X-Content-Type-Options nosniff always;
    add_header Strict-Transport-Security "max-age=31536000" always;
  }
}
# === test_audit.py
import pathlib, tempfile
import audit

def folder(name, text):
    d = pathlib.Path(tempfile.mkdtemp()); (d / name).write_text(text); return d

def test_finds_a_secret_but_never_prints_it():
    found = list(audit.files(folder("settings.py", 'x = 1\nAPI_KEY = "abcdef123456"\n')))
    assert [f.where for f in found] == ["settings.py:2"]
    assert "abcdef" not in audit.report("x", found)

def test_a_reference_to_the_environment_is_fine():
    assert not list(audit.files(folder("a.yaml", "password: ${"$"}{DB_PASSWORD}\n")))

def test_no_permission_no_audit():
    d = folder("scope.json", '{"permission": ""}')
    try: audit.audit(d / "before"); raise AssertionError("it ran!")
    except SystemExit as e: assert "permission" in str(e)

def test_dangerous_compose_lines():
    titles = {f.title for f in audit.files(folder("compose.yaml", "image: x:latest\nprivileged: true\n"))}
    assert len(titles) == 3`,"Writing \"fixed\" into the report without testing again.","আবার test না করে report-এ \"fixed\" লেখা।","What if a finding cannot be repaired now?","কোনো ফল এখন সারানো না গেলে?","Write down who accepts the risk and until when. A signature works wonders.","কে ঝুঁকি মানছে, কতদিন পর্যন্ত, লিখে রাখুন। সই জাদুর মতো কাজ করে।",{"check": "from sec_lab import *\nshop_audit(\"after\")"}],
["Interview and your way into the job · Interview ও চাকরির পথ","Which jobs there are, what they ask, and a plan for six months.","কী কী চাকরি আছে, কী জিজ্ঞেস করে, আর ছয় মাসের plan।","A map with four roads from the same village.","একই গ্রাম থেকে চার রাস্তার মানচিত্র।",r`jobs = {
    "SOC analyst":          {"logs", "network", "linux", "alarms"},
    "Pentester":            {"web", "network", "linux", "report", "scripting"},
    "Application security": {"web", "code review", "scripting", "pipeline"},
    "Cloud security":       {"cloud", "containers", "linux", "rights"},
}
me = {"web", "linux", "scripting", "code review", "containers"}
for job, need in sorted(jobs.items(), key=lambda j: -len(j[1] & me) / len(j[1])):
    print(f"{len(need & me) / len(need):>4.0%}  {job:<21} still to learn: {', '.join(sorted(need - me)) or '-'}")

questions = {
    "Hash or encryption?": "a hash has no way back / encryption has one, with the key",
    "What happens at https://...?": "DNS, TCP, TLS with certificate, then HTTP",
    "XSS or CSRF?": "foreign script runs in the page / foreign page uses your login",
    "Authentication or authorization?": "who are you / what may you do",
    "Find, fix, or prevent?": "all three, and say how you would notice it next time",
    "Your server is hacked. First step?": "do not switch off: isolate, save evidence, inform, then clean",
    "What is zero trust?": "being inside the network proves nothing, each access is checked",
}
for q, a in questions.items(): print(f"\n{q}\n  {a}")

print("\nSix months: 1 Linux and networks | 2 web holes (PortSwigger Academy, free) | 3 own lab as here")
print("            4 logs and detection | 5 TryHackMe or HTB, one report a week | 6 a certificate and applications")`,"Collecting certificates without practice. One written report on your own lab says more.","Practice ছাড়া certificate জমানো। নিজের lab-এর একটা লেখা report বেশি বলে।","I am a developer. Is that an advantage?","আমি developer। এটা কি সুবিধা?","A big one. Application security looks for people who can read code and repair it.","বড় সুবিধা। Application security এমন মানুষ খোঁজে যে code পড়তে আর সারাতে পারে।",{}],
  ],
};
