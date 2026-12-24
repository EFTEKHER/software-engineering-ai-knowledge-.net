const r = String.raw;
export default {
  basic: [
["What DevOps is · DevOps কী","Those who write software and those who run it are one team. Small changes, automatic checks, quick repair. Four numbers show whether it works.","যারা software লেখে আর যারা চালায়, তারা এক দল। ছোট বদল, automatic যাচাই, দ্রুত মেরামত। চার সংখ্যা দেখায় কাজ হচ্ছে কি না।","A restaurant where the cooks also hear the guests. A salty soup is better by the evening.","যে restaurant-এ বাবুর্চিও অতিথির কথা শোনে। লবণ বেশি হলে সন্ধ্যার আগেই ঠিক।",r`from datetime import datetime as T
from statistics import median

releases = [  # written, live, went wrong?, repaired
    ("2026-12-01 10:00", "2026-12-01 15:00", None),
    ("2026-12-02 09:00", "2026-12-02 11:00", None),
    ("2026-12-04 16:00", "2026-12-07 10:00", "2026-12-07 10:40"),
    ("2026-12-08 11:00", "2026-12-08 12:30", None),
    ("2026-12-10 13:00", "2026-12-10 14:00", None),
]
hours = lambda a, b: (T.fromisoformat(b) - T.fromisoformat(a)).total_seconds() / 3600
lead = [hours(w, l) for w, l, _ in releases]
broken = [(l, r) for _, l, r in releases if r]

print(f"How often live?        {len(releases) / 10 * 7:.1f} times a week")
print(f"From idea to live?     {median(lead):.1f} hours (longest {max(lead):.0f})")
print(f"How many go wrong?     {len(broken) / len(releases):.0%}")
print(f"How long to repair?    {median([hours(l, r) * 60 for l, r in broken]):.0f} minutes")

def risk(lines, p=.001): return 1 - (1 - p) ** lines
print("\nchance of a mistake, and where to search")
for n in (10, 200, 5000): print(f"{n:>5} lines in one release: {risk(n):>4.0%}, search in {n} lines")`,"Buying a tool and calling a person \"the DevOps\". It is a way of working. The tools follow.","একটা tool কিনে একজনকে \"DevOps\" ডাকা। এটা কাজের ধরন। Tool পরে আসে।","Is releasing often not dangerous?","ঘন ঘন release কি বিপজ্জনক নয়?","The other way round: ten lines are easy to check and easy to take back, ten thousand are not.","উল্টো: দশ লাইন যাচাই আর ফেরানো সহজ, দশ হাজার নয়।",{}],
["Shell scripts that do not hurt · ক্ষতি করে না এমন shell script","A script does the same thing each time. Four words at the top stop it at the first mistake.","Script প্রতিবার একই কাজ করে। উপরে চার শব্দ প্রথম ভুলেই তাকে থামায়।","A checklist that calls \"stop\" when a step fails, instead of simply reading on.","ধাপ ব্যর্থ হলে \"থামো\" বলা checklist, চুপচাপ এগোনো নয়।",r`# === release.sh
#!/usr/bin/env bash
set -euo pipefail                                        # stop at mistakes, at empty names, inside pipes too

version=${"$"}{1:?"usage: ./release.sh 1.2.3"}
folder="releases/$version"
log() { printf '%s  %s\n' "[release]" "$*" >&2; }

exec 9>.lock
flock -n 9 || { log "somebody else is releasing"; exit 2; }

[[ -e $folder ]] && { log "$version was already built"; exit 3; }
log "building $version"
mkdir -p "$folder"
trap 'log "stopped in the middle, nothing was switched"' ERR    # called when a command fails
echo "$version" > "$folder/version"
[[ $version == *broken* ]] || echo "ok" > "$folder/health"

switch_to() { ln -sfn "$1" live.new && mv -T live.new live; }   # one single moment
check() { [[ -f live/health ]]; }

old=$(readlink live || true)
switch_to "$folder"
if check; then
  log "live: $version"
else
  log "health check failed, going back to ${"$"}{old:-nothing}"
  [[ -z $old ]] || switch_to "$old"
  exit 1
fi`,"Deleting a folder whose name stands in a variable, without checking it. An empty name hits far too much. Write \"${name:?}\", then the script stops instead.","Variable-এ নাম রাখা folder যাচাই ছাড়া মোছা। নাম খালি হলে অনেক বেশি মুছে যায়। লিখুন \"${name:?}\", তাহলে script থেমে যায়।","When do I take Python instead?","কখন Python নেব?","As soon as you need lists, JSON or more than a hundred lines.","তালিকা, JSON বা একশোর বেশি লাইন লাগলেই।",{"lang": "bash", "noTry": 1, "check": "from devops_lab import *\nbash(\"./release.sh 1.4.0\", \"./release.sh 1.5.0\", \"cat live/version\", \"./release.sh\", \"./release.sh 1.5.0-broken; echo exit code $?\", \"cat live/version\", \"ls releases\")"}],
["Git in a team · দলে Git","main is always ready to go live. Each change lives on a short branch, is looked at, and comes back within a day or two.","main সব সময় live-এর জন্য তৈরি। প্রতি বদল ছোট branch-এ থাকে, কেউ দেখে, এক-দুই দিনে ফেরে।","A recipe book in a kitchen. Try out on a slip of paper, only what tastes good goes into the book.","রান্নাঘরের রেসিপি বই। কাগজে চেষ্টা, ভালো হলে তবেই বইয়ে।",r`# === story.sh
set -e
git init -q -b main . && git config user.name Asha && git config user.email asha@example.com
save() { git add -A && git commit -qm "$1"; }

for i in $(seq 1 16); do                                  # sixteen harmless looking changes
  echo "note $i" > "note$i.txt"
  if [ "$i" = 1 ]; then echo 'echo $(( $1 * 115 / 100 ))' > vat.sh; fi
  if [ "$i" = 11 ]; then echo 'echo $(( $1 * 105 / 100 ))' > vat.sh; fi
  save "change $i"
done

echo "--- which one broke the VAT?"
git bisect start HEAD HEAD~15 > /dev/null 2>&1
git bisect run sh -c 'test "$(sh vat.sh 100)" = 115' > bisect.txt 2>&1
bad=$(git rev-parse refs/bisect/bad)
git log -1 --format='found: %s' "$bad"
git bisect reset > /dev/null 2>&1

echo "--- take it back, on a branch"
git switch -qc fix/vat
git revert --no-edit "$bad" > /dev/null
echo "VAT is again: $(sh vat.sh 100)"

echo "--- meanwhile main goes on"
git switch -q main && echo "new idea" > idea.txt && git add idea.txt && git commit -qm "add an idea"
git switch -q fix/vat && git rebase -q main
git switch -q main && git merge -q --no-ff -m "Merge fix/vat" fix/vat
git log --graph -5 --format='%s'`,"Repairing the past on main by force. Take git revert: a new commit that takes the old one back.","main-এর অতীত জোর করে বদলানো। git revert নিন: নতুন commit যা পুরোনোটা ফেরায়।","How do I find the commit that broke it?","কোন commit ভাঙল পাব কীভাবে?","git bisect. It halves the search each time: a thousand commits need ten tries.","git bisect। প্রতিবার খোঁজা অর্ধেক করে: হাজার commit-এ দশ চেষ্টা।",{"lang": "bash", "noTry": 1, "check": "from devops_lab import *\nbash(\"bash story.sh\")"}],
["Images: small, quick, safe · Image: ছোট, দ্রুত, নিরাপদ","An image holds the program and all it needs. Two stages: a big one to build and test, a small one to run.","Image-এ program আর তার সব দরকারি জিনিস থাকে। দুই ধাপ: বানানো আর test-এ বড়টা, চালাতে ছোটটা।","You send the finished cake, not the kitchen.","তৈরি cake পাঠান, রান্নাঘর নয়।",r`# === Dockerfile.first
FROM node:26
COPY . .
RUN npm install
CMD npm start
# === Dockerfile
FROM node:26-alpine AS test
WORKDIR /app
COPY package.json ./
RUN npm install --offline --no-audit
COPY . .
RUN node --test

FROM node:26-alpine
ARG VERSION=dev
ENV NODE_ENV=production VERSION=$VERSION
WORKDIR /app
COPY --from=test /app/package.json /app/server.js ./
USER node
HEALTHCHECK CMD wget -qO- http://localhost:3000/ || exit 1
CMD ["node", "server.js"]
# === .dockerignore
node_modules
.git
.env
# === package.json
{ "name": "hello", "type": "module" }
# === server.js
import { createServer } from "node:http";
export const hello = (name) => ${"`"}Hello ${"$"}{name}, version ${"$"}{process.env.VERSION}${"`"};
if (process.argv[1].endsWith("server.js")) {
  const s = createServer((q, r) => r.end(hello("Asha"))).listen(3000);
  process.on("SIGTERM", () => s.close());
}
# === hello.test.js
import assert from "node:assert/strict";
import { test } from "node:test";
import { hello } from "./server.js";
test("greets", () => assert.match(hello("Babul"), /^Hello Babul/));`,"COPY . . before npm ci. Then each changed letter downloads all packages again.","npm ci-এর আগে COPY . .। তখন প্রতি অক্ষর বদলালে সব package আবার নামে।","Why not the tag latest?","latest tag নয় কেন?","Nobody knows what it was yesterday, so nobody can go back. Give each image its own number.","গতকাল কী ছিল কেউ জানে না, তাই ফেরাও যায় না। প্রতি image-কে নিজের নম্বর দিন।",{"lang": "docker", "noTry": 1, "check": "from devops_lab import *\nimages()"}],
  ],
  mid: [
["A pipeline: from push to image · Pipeline: push থেকে image","A file in the repository says what happens at each push. Every step must be green before the next begins.","Repository-র এক file বলে প্রতি push-এ কী হবে। প্রতি ধাপ সবুজ হলে তবেই পরেরটা।","An assembly line with an inspector after each station.","প্রতি station-এর পরে পরিদর্শকসহ assembly line।",r`# === .github/workflows/check.yml
name: Check
on: [push, pull_request]
permissions: { contents: read }                         # as little power as possible

jobs:
  test:
    runs-on: ubuntu-latest
    strategy: { matrix: { suite: [rules, web] } }        # two jobs at the same time
    steps:
      - uses: actions/checkout@v6
      - run: node --test ${"$"}{{ matrix.suite }}.test.js

  style:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v6
      - run: node --check server.js
      - run: "! grep -rnE '(password|secret) *= *.[A-Za-z0-9]{8,}' --include=*.js ."

  image:
    needs: [test, style]                                 # only if all of them are green
    if: github.ref == 'refs/heads/main'
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v6
      - run: echo "building version ${"$"}{GITHUB_SHA::7}"

# === server.js
export const price = (taka, vat = 15) => Math.round(taka * (100 + vat) / 100);
export const page = (taka) => ${"`"}<b>${"$"}{price(taka)}</b>${"`"};
# === rules.test.js
import assert from "node:assert/strict"; import { test } from "node:test"; import { price } from "./server.js";
test("VAT", () => assert.equal(price(100), 115));
# === web.test.js
import assert from "node:assert/strict"; import { test } from "node:test"; import { page } from "./server.js";
test("page", () => assert.equal(page(200), "<b>230</b>"));
# === package.json
{ "type": "module" }`,"Secrets in the file. They belong into Settings, Secrets. Even better are short-lived logins (OIDC).","File-এ গোপন কথা। এগুলো যায় Settings, Secrets-এ। আরও ভালো ছোট আয়ুর login (OIDC)।","GitHub Actions, GitLab CI, Jenkins, Azure DevOps?","GitHub Actions, GitLab CI, Jenkins, Azure DevOps?","All the same idea: triggers, jobs, steps. If you know one, you read the others in a day.","সব একই ধারণা: trigger, job, step। একটা জানলে বাকিগুলো একদিনে পড়া যায়।",{"lang": "yaml", "noTry": 1, "note": ["Below a small runner of our own plays the run lines of this file in the right order. On GitHub the same file runs by itself after a push.", "নিচে আমাদের নিজের ছোট runner এই file-এর run লাইনগুলো ঠিক ক্রমে চালায়। GitHub-এ push-এর পরে একই file নিজে চলে।"], "check": "from devops_lab import *\npipeline()"}],
["Kubernetes: say what you want · Kubernetes: কী চান বলুন","You write \"three copies of this program\". Kubernetes makes it so and watches day and night that it stays so.","লেখেন \"এই program-এর তিন copy\"। Kubernetes তা করে আর দিনরাত দেখে যেন তা-ই থাকে।","A thermostat. You set 21 degrees and do not light the fire yourself.","Thermostat। 21 ডিগ্রি বসান, আগুন নিজে জ্বালান না।",r`# === web.yaml
apiVersion: apps/v1
kind: Deployment                       # keeps the wanted number of copies alive
metadata: { name: web }
spec:
  replicas: 3
  selector: { matchLabels: { app: web } }
  template:                            # this is what each copy (pod) looks like
    metadata: { labels: { app: web } }
    spec:
      containers:
        - name: web
          image: nginx:alpine
          command: [sh, -c, "hostname > /usr/share/nginx/html/index.html && nginx -g 'daemon off;'"]
          ports: [{ containerPort: 80 }]
---
apiVersion: v1
kind: Service                          # one fixed address in front of all copies
metadata: { name: web }
spec:
  type: NodePort
  selector: { app: web }
  ports: [{ port: 80, nodePort: 30081 }]`,"Starting pods by hand. If one dies, nobody brings it back. Always use a Deployment.","হাতে pod চালানো। মরলে কেউ ফেরায় না। সব সময় Deployment নিন।","Do I need it for a small site?","ছোট site-এ লাগে?","No. One server with docker compose, or a service such as Vercel, is enough for a long time.","না। docker compose-সহ এক server, বা Vercel-এর মতো service অনেক দিন যথেষ্ট।",{"lang": "yaml", "noTry": 1, "check": "from devops_lab import *\nfirst_pods()"}],
["Settings, secrets, health, limits · Setting, গোপন মান, স্বাস্থ্য, সীমা","The same image runs everywhere, only the settings change. Two questions tell Kubernetes how the program feels: alive? ready?","একই image সব জায়গায় চলে, শুধু setting বদলায়। দুই প্রশ্ন Kubernetes-কে program-এর অবস্থা জানায়: বেঁচে আছ? তৈরি?","A shop assistant. Fainted: call the doctor. Only on the phone: send the next customer to a colleague.","দোকানের কর্মী। অজ্ঞান: ডাক্তার। শুধু ফোনে: পরের customer সহকর্মীর কাছে।",r`# === shop.yaml
apiVersion: v1
kind: ConfigMap
metadata: { name: shop }
data:
  GREETING: "Welcome to Dhaka"
  menu.txt: "rice, fish, tea"
---
apiVersion: v1
kind: ConfigMap
metadata: { name: code }
data:
  app.js: |
    let ready = true, hang = false;
    require("http").createServer((q, r) => {
      if (q.url === "/busy") ready = false;
      if (q.url === "/hang") hang = true;
      if (hang) return;                                    // no answer any more
      r.writeHead(q.url === "/ready" && !ready ? 503 : 200).end("ok");
    }).listen(3000);
---
apiVersion: v1
kind: Service
metadata: { name: shop }
spec: { selector: { app: shop }, ports: [{ port: 80, targetPort: 3000 }] }
---
apiVersion: apps/v1
kind: Deployment
metadata: { name: shop }
spec:
  replicas: 2
  selector: { matchLabels: { app: shop } }
  template:
    metadata: { labels: { app: shop } }
    spec:
      containers:
        - name: shop
          image: node:26-alpine
          command: [node, /code/app.js]
          env:
            - name: GREETING
              valueFrom: { configMapKeyRef: { name: shop, key: GREETING } }
            - name: TOKEN
              valueFrom: { secretKeyRef: { name: shop, key: token } }
          volumeMounts: [{ name: code, mountPath: /code }, { name: menu, mountPath: /etc/shop }]
          readinessProbe: { httpGet: { path: /ready, port: 3000 }, periodSeconds: 1, failureThreshold: 2 }
          livenessProbe: { httpGet: { path: /live, port: 3000 }, periodSeconds: 2, failureThreshold: 2, timeoutSeconds: 1 }
          resources:
            requests: { cpu: 50m, memory: 64Mi }           # reserved for it
            limits: { memory: 256Mi }                      # above that it is ended
      terminationGracePeriodSeconds: 2
      volumes:
        - { name: code, configMap: { name: code } }
        - { name: menu, configMap: { name: shop, items: [{ key: menu.txt, path: menu.txt }] } }`,"Asking the database in the liveness check. If it is down for a minute, Kubernetes restarts all programs as well.","Liveness-এ database জিজ্ঞেস করা। সেটা এক মিনিট বন্ধ থাকলে Kubernetes সব program-ও restart করে।","Are Secrets encrypted?","Secret কি encrypt করা?","Only encoded. Limit who may read them, switch on encryption in the cluster, or use an external vault.","শুধু encode করা। কে পড়বে সীমিত করুন, cluster-এ encryption চালু করুন, বা বাইরের vault নিন।",{"lang": "yaml", "noTry": 1, "check": "from devops_lab import *\nhealth()"}],
["New version, and back again · নতুন version, আবার পেছনে","A rolling update exchanges pod by pod. If the new one never becomes ready, the old ones simply stay. Going back is one command.","Rolling update এক এক করে pod বদলায়। নতুনটা তৈরি না হলে পুরোনোরা থেকে যায়। ফেরা এক command।","Changing the wheels of a moving train, wagon by wagon.","চলন্ত ট্রেনের চাকা বদলানো, এক এক বগি করে।",r`# === web.yaml
apiVersion: apps/v1
kind: Deployment
metadata: { name: web }
spec:
  replicas: 3
  minReadySeconds: 1
  strategy: { rollingUpdate: { maxSurge: 1, maxUnavailable: 0 } }
  selector: { matchLabels: { app: web } }
  template:
    metadata: { labels: { app: web } }
    spec:
      containers:
        - name: web
          image: nginx:alpine
          env: [{ name: VERSION, value: "1" }]
          command: [sh, -c, "[ $VERSION = broken ] || echo version $VERSION > /usr/share/nginx/html/hello.txt; exec nginx -g 'daemon off;'"]
          readinessProbe: { httpGet: { path: /hello.txt, port: 80 }, periodSeconds: 1 }
          lifecycle: { preStop: { exec: { command: [sleep, "2"] } } }     # finish what is open
---
apiVersion: v1
kind: Service
metadata: { name: web }
spec: { type: NodePort, selector: { app: web }, ports: [{ port: 80, nodePort: 30082 }] }`,"Changing the database so that the old version no longer runs. For minutes both run side by side: first add, later remove.","Database এমন বদলানো যে পুরোনো version চলে না। কয়েক মিনিট দুটোই পাশাপাশি চলে: আগে যোগ, পরে মোছা।","Blue-green, canary?","Blue-green, canary?","Two complete worlds and one switch / first five percent of the visitors, then all.","দুই পুরো জগৎ আর এক switch / আগে পাঁচ ভাগ visitor, তারপর সবাই।",{"lang": "yaml", "noTry": 1, "check": "from devops_lab import *\nrollout()"}],
  ],
  adv: [
["Terraform: servers from a file · Terraform: file থেকে server","You describe networks, machines and databases in files. Terraform compares with reality and shows a plan before it touches anything.","Network, machine আর database file-এ বর্ণনা করেন। Terraform বাস্তবের সাথে মেলায় আর কিছু ছোঁয়ার আগে plan দেখায়।","An architect's drawing that builds the house itself, and shows beforehand which wall will move.","স্থপতির নকশা, যা নিজেই বাড়ি বানায়, আর আগেই দেখায় কোন দেয়াল সরবে।",r`# === main.tf
terraform {
  required_providers {
    docker = { source = "kreuzwerker/docker", version = "~> 3.0" }
    random = { source = "hashicorp/random" }
  }
}

variable "copies" {
  type    = number
  default = 2
  validation {
    condition     = var.copies >= 1 && var.copies <= 5
    error_message = "Between 1 and 5 copies, please."
  }
}

resource "random_password" "db" {
  length  = 24
  special = false
}
resource "docker_network" "inside" { name = "tf-inside" }

data "docker_image" "db" { name = "postgres:17-alpine" }
resource "docker_container" "db" {
  name  = "tf-db"
  image = data.docker_image.db.id
  env   = ["POSTGRES_PASSWORD=${"$"}{random_password.db.result}"]
  networks_advanced { name = docker_network.inside.name }
}

data "docker_image" "web" { name = "nginx:alpine" }
resource "docker_container" "web" {
  count = var.copies
  name  = "tf-web-${"$"}{count.index + 1}"
  image = data.docker_image.web.id
  networks_advanced { name = docker_network.inside.name }
  ports {
    internal = 80
    external = 8101 + count.index
  }
}

output "addresses" { value = [for c in docker_container.web : "http://localhost:${"$"}{c.ports[0].external}"] }
output "password" {
  value     = random_password.db.result
  sensitive = true
}`,"Changing something by hand in the cloud console. At the next run Terraform takes it back, or you wonder for hours.","Cloud console-এ হাতে বদলানো। পরের বার Terraform তা ফিরিয়ে দেয়, বা আপনি ঘণ্টা ধরে ভাবেন।","What is the state file?","State file কী?","Terraform's memory of what it has built. It may hold secrets: keep it in a locked remote storage, never in Git.","Terraform যা বানিয়েছে তার স্মৃতি। গোপন কথা থাকতে পারে: তালাবদ্ধ remote storage-এ রাখুন, Git-এ কখনো নয়।",{"lang": "hcl", "noTry": 1, "note": ["We build with docker on our own computer, so it costs nothing. For AWS, Azure or Google only the provider and the names of the resources change. OpenTofu is the free sister with the same commands.", "নিজের computer-এ docker দিয়ে বানাই, তাই খরচ নেই। AWS, Azure বা Google-এ শুধু provider আর resource-এর নাম বদলায়। OpenTofu একই command-এর মুক্ত বোন।"], "check": "from devops_lab import *\nterraform()"}],
["Ansible: setting up many servers · Ansible: অনেক server সাজানো","A list of wishes: this user, this file, this service. Run it once or ten times, the result is the same.","ইচ্ছার তালিকা: এই user, এই file, এই service। একবার চালান বা দশবার, ফল একই।","A caretaker with a checklist. What is already right he leaves alone.","Checklist-সহ তত্ত্বাবধায়ক। যা আগেই ঠিক, তা ছোঁয় না।",r`# === site.yml
- name: Web servers
  hosts: web
  vars:
    shop_name: Asha Store
    open_ports: [22, 443]
  tasks:
    - name: The program has its own user without a login
      ansible.builtin.user: { name: shop, system: true, shell: /usr/sbin/nologin }

    - name: Folders
      ansible.builtin.file: { path: "{{ item }}", state: directory, owner: shop, mode: "0750" }
      loop: [/srv/shop, /srv/shop/data]

    - name: Settings from a template
      ansible.builtin.template: { src: shop.conf.j2, dest: /srv/shop/shop.conf, owner: shop, mode: "0640" }
      notify: Restart the shop

    - name: Only keys, no passwords for SSH
      ansible.builtin.lineinfile:
        path: /etc/ssh/sshd_config
        regexp: '^#?PasswordAuthentication'
        line: PasswordAuthentication no
        create: true
        mode: "0600"

    - name: Is the setting really there?
      ansible.builtin.command: grep -c "{{ shop_name }}" /srv/shop/shop.conf
      register: found
      changed_when: false
      failed_when: found.stdout != "1"

  handlers:
    - name: Restart the shop                              # only if a task above has reported a change
      ansible.builtin.debug: { msg: "restarting now" }

# === shop.conf.j2
# written by Ansible, please do not change by hand
name = {{ shop_name }}
{% for p in open_ports %}
listen = {{ p }}
{% endfor %}

# === hosts.ini
[web]
server1 ansible_connection=local`,"Using shell for everything. Then Ansible does not know whether something is already done.","সব কিছুতে shell। তখন Ansible জানে না কাজটা আগেই হয়েছে কি না।","Terraform or Ansible?","Terraform, না Ansible?","Terraform orders the machines, Ansible furnishes them. With containers one needs less of the second.","Terraform machine আনে, Ansible সাজায়। Container থাকলে দ্বিতীয়টা কম লাগে।",{"lang": "yaml", "noTry": 1, "check": "from devops_lab import *\nansible()"}],
["Monitoring: numbers and alarms · Monitoring: সংখ্যা ও alarm","The program shows its numbers under /metrics. Prometheus collects them every few seconds. Rules ring before the customers do.","Program /metrics-এ সংখ্যা দেখায়। Prometheus কয়েক সেকেন্ড পরপর তা জমায়। Customer-এর আগে rule ঘণ্টা বাজায়।","The dashboard of a car. You need not open the engine to see that the oil is low.","গাড়ির dashboard। তেল কম দেখতে engine খুলতে হয় না।",r`# === prometheus.yml
global: { scrape_interval: 1s, evaluation_interval: 1s }
rule_files: [rules.yml]
scrape_configs:
  - job_name: links
    static_configs: [{ targets: ["localhost:3000"] }]

# === rules.yml
groups:
  - name: links
    rules:
      - alert: ManyErrors
        expr: sum(rate(http_requests_total{code=~"5.."}[20s])) / sum(rate(http_requests_total[20s])) > 0.05
        for: 5s                                          # not for a single hiccup
        annotations: { summary: "{{ $value | humanizePercentage }} errors" }

# === questions.txt
sum by (code) (increase(http_requests_total[30s]))
histogram_quantile(0.95, sum by (le) (rate(http_seconds_bucket[30s])))
up{job="links"}`,"Alarms about causes such as \"CPU 90 percent\". Ring for what customers feel: errors and slowness.","\"CPU 90 percent\"-এর মতো কারণে alarm। Customer যা টের পায় তাতে বাজান: error আর ধীরতা।","What are the four golden signals?","চার golden signal কী?","How many, how slow, how many errors, how full. If you know nothing else, watch these.","কত, কত ধীর, কত error, কত ভরা। আর কিছু না জানলে এগুলো দেখুন।",{"lang": "yaml", "noTry": 1, "check": "from devops_lab import *\nmonitoring()"}],
["How good is good enough? · কতটা ভালো হলে যথেষ্ট?","100 percent does not exist. Agree on a goal, for example 99.9. What is left over is your error budget for new things.","100 শতাংশ বলে কিছু নেই। একটা লক্ষ্য ঠিক করুন, যেমন 99.9। যা বাকি থাকে তা নতুন কিছুর error budget।","Pocket money. As long as something is left, you may try things out. If it is gone, you save.","হাতখরচ। যতক্ষণ আছে, চেষ্টা করা যায়। শেষ হলে জমাতে হয়।",r`MONTH = 30 * 24 * 60
for goal in (.99, .999, .9999): print(f"{goal:.2%} means {MONTH * (1 - goal):>6.1f} minutes down a month")

def chain(*parts):
    total = 1
    for p in parts: total *= p
    return total
print(f"\nfour services in a row, each 99.9%: {chain(.999, .999, .999, .999):.2%}")
print(f"two copies side by side, each 99%:  {1 - .01 * .01:.2%}")

goal, visits, errors = .999, 4_200_000, [300, 280, 2600, 310]          # weeks of this month
budget = visits * (1 - goal); used = 0
print(f"\nerror budget: {budget:,.0f} bad answers")
for week, e in enumerate(errors, 1):
    used += e; left = 1 - used / budget
    print(f"week {week}: {left:>4.0%} left  {'#' * round(left * 30):<30} {'release as you like' if left > .3 else 'only repairs now'}")

def burn(errors, requests, goal=.999): return errors / requests / (1 - goal)
print("\nHow fast does the budget burn?")
for name, long, short in [("tiny hiccup", (40, 60_000), (40, 5_000)), ("slow leak", (200, 60_000), (18, 5_000)), ("fire", (1200, 60_000), (150, 5_000))]:
    l, s = burn(*long), burn(*short)                                    # last hour, last five minutes
    print(f"{name:<12} hour x{l:>4.1f}, 5 minutes x{s:>4.1f} -> {'WAKE SOMEBODY' if l > 14.4 and s > 14.4 else 'ticket for tomorrow' if l > 3 and s > 3 else 'nothing'}")`,"Promising the customers 99.99 without knowing what it costs: four minutes a month, day and night.","খরচ না জেনে customer-কে 99.99 কথা দেওয়া: মাসে চার মিনিট, দিনরাত।","SLI, SLO, SLA?","SLI, SLO, SLA?","What you measure, the goal you set yourself, and the contract with penalty.","যা মাপেন, নিজের লক্ষ্য, আর জরিমানাসহ চুক্তি।",{}],
["GitOps: Git is the truth · GitOps: Git-ই সত্য","Nobody types kubectl by hand any more. What stands in Git is brought into the cluster by a program, again and again.","হাতে আর কেউ kubectl লেখে না। Git-এ যা আছে, এক program তা বারবার cluster-এ আনে।","A room with a photo on the door: \"This is how it looks when it is tidy\". Every evening somebody compares.","দরজায় ছবি: \"গোছানো হলে এমন দেখায়\"। প্রতি সন্ধ্যায় কেউ মেলায়।",r`# === gitops.sh
#!/usr/bin/env bash
# what Argo CD and Flux do: fetch, compare, adjust, and all over again
set -euo pipefail
while true; do
  git -C cluster pull -q
  if ! kubectl diff -k cluster/live > diff.txt 2>/dev/null; then
    echo "different: $(grep -E '^[+] ' diff.txt | grep -E 'replicas|MOOD|value' | tr -s ' ' | sort -u | tr '\n' ' ')"
    kubectl apply -k cluster/live > /dev/null 2>&1
    echo "adjusted to commit: $(git -C cluster log -1 --format=%s)"
  fi
  sleep 1
done

# === base/kustomization.yaml
resources: [web.yaml]
# === base/web.yaml
apiVersion: apps/v1
kind: Deployment
metadata: { name: web }
spec:
  replicas: 1
  selector: { matchLabels: { app: web } }
  template:
    metadata: { labels: { app: web } }
    spec:
      containers: [{ name: web, image: "nginx:alpine", env: [{ name: MOOD, value: calm }] }]
# === live/kustomization.yaml
resources: [../base]
replicas: [{ name: web, count: 2 }]`,"Copying the files for test and live. Take one base and small differences (overlays).","Test আর live-এর জন্য file copy করা। এক base আর ছোট পার্থক্য (overlay) নিন।","Which program does it?","কোন program করে?","Argo CD or Flux. Below stands the heart of both in fifteen lines.","Argo CD বা Flux। নিচে দুটোর হৃদয়, পনেরো লাইনে।",{"lang": "bash", "noTry": 1, "check": "from devops_lab import *\ngitops()"}],
  ],
  job: [
["Project: Links, the program · Project: Links, program","A link shortener, small on purpose. Around it you build everything that a real service needs. First the program that behaves well.","Link shortener, ইচ্ছা করেই ছোট। চারপাশে আসল service-এর সব বানাবেন। আগে ভদ্র আচরণের program।","A good guest: says when he is ready, says when he leaves, and does not simply disappear in the middle of a sentence.","ভালো অতিথি: তৈরি হলে বলে, যাওয়ার আগে বলে, কথার মাঝে উধাও হয় না।",r`// === app/links.js
// The rules: make a short link, find it again. The store is handed in, so tests need no Redis.
import { randomInt } from "node:crypto";

const LETTERS = "abcdefghjkmnpqrstuvwxyz23456789"; // without l, i, o, 0, 1: easy to read aloud
export const makeCode = (n = 6) => Array.from({ length: n }, () => LETTERS[randomInt(LETTERS.length)]).join("");

export function goodAddress(text) {
  if (!URL.canParse(text) || text.length > 2000) return false;
  return ["http:", "https:"].includes(new URL(text).protocol);
}
export function createLinks(store, code = makeCode) {
  return {
    async make(address) {
      if (!goodAddress(address)) return null;
      for (let i = 0; i < 5; i++) {
        const c = code();
        if (await store.addIfNew(c, new URL(address).href)) return c;
      }
      throw new Error("no free code found");
    },
    find: (c) => store.get(c),
  };
}
export function memoryStore() {
  const m = new Map();
  return { addIfNew: async (k, v) => !m.has(k) && !!m.set(k, v), get: async (k) => m.get(k) ?? null, ready: async () => true, close: async () => {} };
}
// === app/server.js
import { createServer } from "node:http";
import { pathToFileURL } from "node:url";
import { createLinks, memoryStore } from "./links.js";
import { redisStore } from "./redis.js";

export function createApp(store, { version = "dev", slowMs = 0 } = {}) {
  const links = createLinks(store), count = new Map(), times = [0, 0, 0, 0], LIMITS = [0.05, 0.2, 1, Infinity];
  let seconds = 0, leaving = false;

  const metrics = () => [
    "# TYPE http_requests_total counter",
    ...[...count].map(([code, n]) => ${"`"}http_requests_total{code="${"$"}{code}"} ${"$"}{n}${"`"}),
    "# TYPE http_seconds histogram",
    ...LIMITS.map((l, i) => ${"`"}http_seconds_bucket{le="${"$"}{l === Infinity ? "+Inf" : l}"} ${"$"}{times[i]}${"`"}),
    ${"`"}http_seconds_sum ${"$"}{seconds}${"`"}, ${"`"}http_seconds_count ${"$"}{times[3]}${"`"},
    ${"`"}app_info{version="${"$"}{version}"} 1${"`"},
  ].join("\n") + "\n";

  const server = createServer(async (q, r) => {
    const start = performance.now(), path = q.url.split("?")[0];
    const send = (code, body = "", type = "application/json", more = {}) => {
      if (!["/live", "/ready", "/metrics"].includes(path)) {
        const s = (performance.now() - start) / 1000;
        count.set(code, (count.get(code) ?? 0) + 1); seconds += s;
        LIMITS.forEach((l, i) => s <= l && times[i]++);
        console.log(JSON.stringify({ at: new Date().toISOString(), method: q.method, path, code, ms: Math.round(s * 1000) }));
      }
      r.writeHead(code, { "content-type": type, "x-version": version, ...(leaving && { connection: "close" }), ...more }).end(body);
    };
    try {
      if (path === "/live") return send(200, "alive", "text/plain");                                       // is the program running?
      if (path === "/ready") return send(!leaving && (await store.ready().catch(() => false)) ? 200 : 503);  // may it get work?
      if (path === "/metrics") return send(200, metrics(), "text/plain");
      if (slowMs) await new Promise((x) => setTimeout(x, slowMs));
      if (path === "/" && q.method === "GET") return send(200, JSON.stringify({ app: "links", version }));
      if (path === "/links" && q.method === "POST") {
        let text = "";
        for await (const part of q) if ((text += part).length > 4000) return send(413);
        let address; try { address = JSON.parse(text).address; } catch { return send(400, '{"error":"no JSON"}'); }
        const code = await links.make(address);
        return code ? send(201, JSON.stringify({ code })) : send(422, '{"error":"a full http address, please"}');
      }
      const to = /^\/[a-z0-9]{4,12}$/.test(path) && (await links.find(path.slice(1)));
      return to ? send(302, "", "text/plain", { location: to }) : send(404);
    } catch (e) {
      console.error(JSON.stringify({ at: new Date().toISOString(), error: e.message }));
      send(503, '{"error":"please try again"}');
    }
  });
  return {
    server,
    async leave(waitMs = 5000) {                                  // first say "no more work", then finish what is open
      leaving = true;
      await new Promise((x) => setTimeout(x, waitMs));
      await new Promise((x) => { server.close(x); server.closeIdleConnections(); });
      await store.close();
    },
  };
}

if (import.meta.url === pathToFileURL(process.argv[1]).href) {
  const store = process.env.REDIS_URL ? redisStore(process.env.REDIS_URL) : memoryStore();
  const app = createApp(store, { version: process.env.VERSION, slowMs: +process.env.SLOW_MS || 0 });
  app.server.listen(process.env.PORT ?? 3000, () => console.log(${"`"}links ${"$"}{process.env.VERSION ?? "dev"} is listening${"`"}));
  for (const s of ["SIGTERM", "SIGINT"]) process.once(s, async () => { await app.leave(+(process.env.LEAVE_MS ?? 5000)); process.exit(0); });
}
// === app/app.test.js
import assert from "node:assert/strict";
import { after, before, test } from "node:test";
import { createLinks, goodAddress, memoryStore } from "./links.js";
import { createApp } from "./server.js";

let base, app, broken = false;
before(async () => {
  const m = memoryStore();
  app = createApp({ ...m, get: async (k) => { if (broken) throw new Error("down"); return m.get(k); }, ready: async () => !broken }, { version: "t" });
  await new Promise((x) => app.server.listen(0, x));
  base = ${"`"}http://localhost:${"$"}{app.server.address().port}${"`"};
});
after(() => app.server.close());
const post = (body) => fetch(base + "/links", { method: "POST", body: typeof body === "string" ? body : JSON.stringify(body) });

test("make a link and follow it", async () => {
  const { code } = await (await post({ address: "https://example.com/a?b=1" })).json();
  const r = await fetch(${"`"}${"$"}{base}/${"$"}{code}${"`"}, { redirect: "manual" });
  assert.equal(r.status, 302);
  assert.equal(r.headers.get("location"), "https://example.com/a?b=1");
});
test("refuses what is no web address", async () => {
  assert.deepEqual(["javascript:alert(1)", "example.com", "", "ftp://x.y"].map(goodAddress), [false, false, false, false]);
  assert.equal((await post({ address: "javascript:alert(1)" })).status, 422);
  assert.equal((await post("{oops")).status, 400);
  assert.equal((await fetch(base + "/unknown")).status, 404);
});
test("a code that is taken is not overwritten", async () => {
  const codes = ["aaaa", "aaaa", "bbbb"], links = createLinks(memoryStore(), () => codes.shift());
  assert.equal(await links.make("https://one.example"), "aaaa");
  assert.equal(await links.make("https://two.example"), "bbbb");
  assert.equal(await links.find("aaaa"), "https://one.example/");
});
test("store down: not ready, but alive", async () => {
  broken = true;
  assert.equal((await fetch(base + "/ready")).status, 503);
  assert.equal((await fetch(base + "/live")).status, 200);
  assert.equal((await fetch(base + "/abcd")).status, 503);
  broken = false;
});
test("counts for the monitoring", async () => {
  const m = await (await fetch(base + "/metrics")).text();
  assert.match(m, /http_requests_total\{code="302"\} 1/);
  assert.match(m, /http_seconds_bucket\{le="\+Inf"\} \d+/);
});
# === app/Dockerfile
FROM node:26-alpine AS test
WORKDIR /app
COPY . .
RUN node --test

FROM node:26-alpine
ARG VERSION=dev
ENV NODE_ENV=production VERSION=$VERSION
WORKDIR /app
COPY --from=test /app/package.json /app/links.js /app/redis.js /app/server.js ./
USER node
EXPOSE 3000
CMD ["node", "server.js"]`,"Ending at once at SIGTERM. Then at each release some customers get a broken answer.","SIGTERM পেয়ে সাথে সাথে শেষ হওয়া। তখন প্রতি release-এ কিছু customer ভাঙা উত্তর পায়।","Why no packages at all?","কোনো package নেই কেন?","So that you see everything that happens. In your own project take a web framework and the redis package.","যেন সব কী ঘটে দেখতে পান। নিজের project-এ web framework আর redis package নিন।",{"lang": "javascript", "noTry": 1, "note": ["The full project is on GitHub in samples/devops-links.", "পুরো project GitHub-এ samples/devops-links-এ।"], "check": "from devops_lab import *\nlinks_tests()"}],
["Project: release under load · Project: চাপের মধ্যে release","Three copies in Kubernetes, ten customers who never stop, and in the middle a new version. The goal: not one error.","Kubernetes-এ তিন copy, দশ customer কখনো থামে না, আর মাঝখানে নতুন version। লক্ষ্য: একটাও error নয়।","Changing the tyres while driving. It sounds mad, but with the right order nobody notices.","চলতে চলতে চাকা বদল। পাগলামি শোনায়, কিন্তু ঠিক ক্রমে কেউ টের পায় না।",r`# === k8s/base/app.yaml
apiVersion: apps/v1
kind: Deployment
metadata: { name: links }
spec:
  replicas: 2
  selector: { matchLabels: { app: links } }
  strategy: { rollingUpdate: { maxUnavailable: 0, maxSurge: 1 } } # never fewer than wanted
  template:
    metadata: { labels: { app: links } }
    spec:
      terminationGracePeriodSeconds: 20
      securityContext: { runAsNonRoot: true, runAsUser: 1000 }
      containers:
        - name: links
          image: links
          env: [{ name: REDIS_URL, value: "redis://store:6379" }]
          ports: [{ containerPort: 3000 }]
          readinessProbe: { httpGet: { path: /ready, port: 3000 }, periodSeconds: 2 }
          livenessProbe: { httpGet: { path: /live, port: 3000 }, periodSeconds: 10 }
          resources: { requests: { cpu: 50m, memory: 64Mi }, limits: { memory: 192Mi } }
          securityContext: { readOnlyRootFilesystem: true, allowPrivilegeEscalation: false, capabilities: { drop: [ALL] } }
---
apiVersion: v1
kind: Service
metadata: { name: links }
spec:
  selector: { app: links }
  ports: [{ port: 80, targetPort: 3000 }]
# === k8s/base/store.yaml
apiVersion: apps/v1
kind: StatefulSet
metadata: { name: store }
spec:
  serviceName: store
  selector: { matchLabels: { app: store } }
  template:
    metadata: { labels: { app: store } }
    spec:
      containers:
        - name: redis
          image: redis:7-alpine
          args: ["--appendonly", "yes"] # writes every change to the disk
          ports: [{ containerPort: 6379 }]
          readinessProbe: { exec: { command: [redis-cli, ping] }, periodSeconds: 2 }
          volumeMounts: [{ name: data, mountPath: /data }]
  volumeClaimTemplates:
    - metadata: { name: data }
      spec: { accessModes: [ReadWriteOnce], resources: { requests: { storage: 1Gi } } }
---
apiVersion: v1
kind: Service
metadata: { name: store }
spec:
  clusterIP: None
  selector: { app: store }
  ports: [{ port: 6379 }]
# === k8s/live/kustomization.yaml
resources: [../base]
namespace: links
replicas: [{ name: links, count: 3 }]
images: [{ name: links, newName: links, newTag: "1.0.0" }] # the pipeline writes the new number here
patches:
  - patch: |
      apiVersion: v1
      kind: Service
      metadata: { name: links }
      spec: { type: NodePort, ports: [{ port: 80, targetPort: 3000, nodePort: 30080 }] }
// === load.js
// Plays customers and counts every mistake: node load.js http://localhost:30080 20
const [, , base, seconds = 10] = process.argv;
const { code } = await (await fetch(base + "/links", { method: "POST", body: JSON.stringify({ address: "https://example.com/" }) })).json();
const end = Date.now() + seconds * 1000, codes = {}, versions = {}, times = [];

await Promise.all(Array.from({ length: 10 }, async () => {
  while (Date.now() < end) {
    const t = performance.now();
    let result;
    try {
      const r = await fetch(${"`"}${"$"}{base}/${"$"}{code}${"`"}, { redirect: "manual", signal: AbortSignal.timeout(3000) });
      result = r.status; versions[r.headers.get("x-version")] = (versions[r.headers.get("x-version")] ?? 0) + 1;
    } catch (e) { result = e.cause?.code ?? e.name; }
    codes[result] = (codes[result] ?? 0) + 1;
    times.push(performance.now() - t);
    await new Promise((x) => setTimeout(x, 20));
  }
}));
times.sort((a, b) => a - b);
const good = codes[302] ?? 0;
console.log(JSON.stringify({ requests: times.length, answers: codes, right: ((good / times.length) * 100).toFixed(2) + "%", versions: Object.keys(versions), p95ms: Math.round(times[Math.floor(times.length * 0.95)]) }));
process.exit(good / times.length >= 0.999 ? 0 : 1);`,"Testing a release only without visitors. The mistakes sit in the seconds of the change.","Visitor ছাড়া release test। ভুল থাকে বদলের কয়েক সেকেন্ডে।","What if the store itself is changed?","Store নিজে বদলালে?","Then one needs a second one that takes over (Redis Sentinel, a managed database). Here there is only one, and the next lesson shows what that means.","তখন দ্বিতীয় একটা লাগে যে কাজ নেয় (Redis Sentinel, managed database)। এখানে একটাই, মানে কী তা পরের lesson দেখায়।",{"lang": "yaml", "noTry": 1, "check": "from devops_lab import *\nlinks_release()"}],
["Project: the pipeline and a bad day · Project: pipeline ও এক খারাপ দিন","From push to cluster without a hand on it. Then we break things on purpose: a pod, the store, a wrong version.","হাত না লাগিয়ে push থেকে cluster। তারপর ইচ্ছা করে ভাঙি: pod, store, ভুল version।","A fire drill. Better to find the locked emergency exit today.","আগুনের মহড়া। জরুরি দরজায় তালা আজ পাওয়াই ভালো।",r`# === .github/workflows/deliver.yml
name: Deliver
on:
  push: { branches: [main] }
  pull_request:
permissions: { contents: read }
concurrency: { group: "${"$"}{{ github.ref }}", cancel-in-progress: true }

jobs:
  test:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v6
      - uses: actions/setup-node@v6
        with: { node-version: 26 }
      - run: node --test
        working-directory: app
      - run: docker run --rm -v "$PWD/monitoring:/m" -w /m --entrypoint promtool prom/prometheus test rules rules.test.yaml

  image:
    needs: test
    if: github.ref == 'refs/heads/main'
    runs-on: ubuntu-latest
    permissions: { contents: write, packages: write }
    steps:
      - uses: actions/checkout@v6
      - run: echo "TAG=$(date +%Y%m%d)-${"$"}{GITHUB_SHA::7}" >> "$GITHUB_ENV"
      - uses: docker/login-action@v4
        with: { registry: ghcr.io, username: "${"$"}{{ github.actor }}", password: "${"$"}{{ secrets.GITHUB_TOKEN }}" }
      - run: docker build --build-arg VERSION=$TAG -t ghcr.io/${"$"}{GITHUB_REPOSITORY,,}/links:$TAG app
      - run: docker push ghcr.io/${"$"}{GITHUB_REPOSITORY,,}/links:$TAG
      - name: Write the new number into Git. Argo CD or Flux sees it and brings it into the cluster
        run: |
          sed -i "s|newTag: .*|newTag: \"$TAG\" }]|; s|newName: [^,]*|newName: ghcr.io/${"$"}{GITHUB_REPOSITORY,,}/links|" k8s/live/kustomization.yaml
          git config user.name "github-actions" && git config user.email "actions@users.noreply.github.com"
          git commit -am "links $TAG [skip ci]" && git push
# === monitoring/rules.yaml
groups:
  - name: links
    rules:
      - record: links:errors:ratio5m
        expr: sum(rate(http_requests_total{code=~"5.."}[5m])) / sum(rate(http_requests_total[5m]))
      - alert: ManyErrors
        expr: links:errors:ratio5m > 0.02
        for: 2m
        labels: { level: page }
        annotations: { summary: "{{ $value | humanizePercentage }} of all answers are errors", what_to_do: "Newest release? kubectl rollout undo deployment/links" }
      - alert: Slow
        expr: histogram_quantile(0.95, sum by (le) (rate(http_seconds_bucket[5m]))) > 0.2
        for: 10m
        labels: { level: ticket }
      - alert: NobodyThere
        expr: absent(up{job="links"} == 1)
        for: 1m
        labels: { level: page }
# === monitoring/rules.test.yaml
rule_files: [rules.yaml]
evaluation_interval: 1m
tests:
  - interval: 1m
    input_series:
      - { series: 'http_requests_total{code="302"}', values: "0+90x20" }
      - { series: 'http_requests_total{code="503"}', values: "0x10 10+10x9" } # errors begin after ten minutes
      - { series: 'up{job="links"}', values: "1x20" }
    alert_rule_test:
      - { eval_time: 9m, alertname: ManyErrors } # quiet
      - eval_time: 18m
        alertname: ManyErrors
        exp_alerts: [{ exp_labels: { level: page }, exp_annotations: { summary: "10% of all answers are errors", what_to_do: "Newest release? kubectl rollout undo deployment/links" } }]
  - interval: 1m
    input_series: [{ series: 'up{job="links"}', values: "1x3 0x5" }]
    alert_rule_test:
      - { eval_time: 2m, alertname: NobodyThere }
      - { eval_time: 7m, alertname: NobodyThere, exp_alerts: [{ exp_labels: { level: page } }] }`,"Testing alarms for the first time in a real failure. promtool plays them through in a second.","আসল বিপদে প্রথমবার alarm test। promtool এক সেকেন্ডে চালিয়ে দেখে।","What do I write after a failure?","বিপদের পরে কী লিখব?","What happened, why, what helped, what we change, by when. No names, no guilt.","কী ঘটল, কেন, কী কাজে এল, কী বদলাব, কবের মধ্যে। নাম নয়, দোষ নয়।",{"lang": "yaml", "noTry": 1, "check": "from devops_lab import *\nlinks_drill()"}],
["Interview: DevOps · Interview: DevOps","Typical questions, a failure to search for, and what you can show.","চেনা প্রশ্ন, খুঁজে বের করার এক বিপদ, আর যা দেখাতে পারেন।","A doctor asks first where it hurts and since when.","ডাক্তার আগে জিজ্ঞেস করেন কোথায় ব্যথা, কবে থেকে।",r`def search(symptoms):
    """The site is down. Go from outside to inside, one question at a time."""
    steps = [("Does the name lead to the right address?", "dns", "dig shop.example"),
             ("Is the certificate still valid?", "certificate", "curl -v https://shop.example"),
             ("Does the load balancer answer, with which code?", "balancer", "curl -I ..."),
             ("Are pods ready?", "pods", "kubectl get pods; kubectl describe pod ..."),
             ("What do they say?", "program", "kubectl logs ... --previous"),
             ("What was changed last?", "change", "kubectl rollout history; git log"),
             ("Database, disk, memory?", "store", "df -h; free -m")]
    for n, (question, key, command) in enumerate(steps, 1):
        bad = key in symptoms
        print(f"{n}. {question:<48} {'<-- HERE: ' + symptoms[key] if bad else 'ok'}   [{command}]")
        if bad: return
search({"pods": "0 of 3 ready, probe fails since 14:02", "change": "new version at 14:01"})
print("First take it back (rollout undo), then search in peace.\n")

for q, a in {
    "Docker image or container?": "the recipe with all ingredients / the running dish",
    "What happens at docker stop?": "SIGTERM, ten seconds of time, then SIGKILL",
    "Deployment, StatefulSet, DaemonSet?": "equal copies / with name and disk / one on each machine",
    "Liveness or readiness?": "start anew / send no visitors",
    "Pod in CrashLoopBackOff?": "logs --previous, describe, exit code: 137 is memory, 1 a mistake in the program",
    "Terraform plan shows destroy?": "stop, find out why, perhaps moved or import",
    "Blue-green or canary?": "switch all at once / a few first, then more",
    "How do secrets get into the cluster?": "from a vault (External Secrets) or encrypted in Git (SOPS), never plain",
    "Observability?": "metrics: something is wrong, traces: where, logs: why"}.items(): print(f"{q}\n  {a}")`,"Listing twenty tools. Rather tell of one release that went wrong and how you found it.","বিশ tool-এর নাম বলা। বরং ভুল হওয়া এক release-এর কথা বলুন, আর কীভাবে ধরলেন।","Which certificate helps?","কোন certificate কাজে লাগে?","CKAD or CKA for Kubernetes, one of the big clouds, Terraform Associate. Your own project counts more.","Kubernetes-এ CKAD বা CKA, একটা বড় cloud, Terraform Associate। নিজের project বেশি গোনা হয়।",{}],
  ],
};
