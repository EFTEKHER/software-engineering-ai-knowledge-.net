const r = String.raw;
// check runs the shown config on a real Nginx (scripts/nginx_lab.py).
const nginx = (check, more) => ({ lang: "nginx", check: "from nginx_lab import lab\n" + check, ...more });
const steps = (en, bn, more) => ({ lang: "powershell", steps: en, stepsBn: bn, ...more });
const code = 'curl -s -o /dev/null -w "%{http_code}\\n" ';
const standIn = ["In this test a small program stands in for the .NET app.", "এই test-এ .NET app-এর জায়গায় একটি ছোট program আছে।"];
export default {
  basic: [
["What is a web server? · Web server কী?","A web server waits for requests and sends back files or answers. Nginx is the common one on Linux. IIS comes with Windows.","Web server request-এর অপেক্ষা করে, তারপর file বা উত্তর পাঠায়। Linux-এ Nginx বেশি চলে। IIS আসে Windows-এর সাথে।","A receptionist: greets every visitor and gives a leaflet, or calls the right person.","Reception-এর মানুষ: অতিথিকে কাগজ দেন, বা ঠিক লোককে ডাকেন।",r`Browser  ---- "GET /menu" ---->  Web server (Nginx or IIS)
                                  |  file on disk?   -> send the file
                                  |  needs the app?  -> ask your .NET app
Browser  <--- page + code 200 --  Web server

Port 80   http
Port 443  https
Port 5000 your .NET app, seen only inside the server`,"Thinking the web server is your app. Your .NET app runs behind it.","Web server-কেই নিজের app ভাবা। .NET app তার পেছনে চলে।","Which port does https use?","https কোন port ব্যবহার করে?","443","443",{lang:"text"}],
["Reverse proxy: the idea · Reverse proxy: ধারণা","A reverse proxy stands in front of your app. It handles https, files, limits and many visitors, and passes only the real work to the app.","Reverse proxy app-এর সামনে দাঁড়ায়। https, file, সীমা ও ভিড় সামলায়, আসল কাজটুকু app-কে দেয়।","A waiter between guests and the kitchen. Guests never walk into the kitchen.","অতিথি ও রান্নাঘরের মাঝে waiter। অতিথি রান্নাঘরে ঢোকেন না।",r`                     +--> /            files (HTML, CSS, images)
Visitor --https--> Nginx
                     +--> /api/        .NET app on 127.0.0.1:5000
                     +--> /reports/    another app on 127.0.0.1:5001

What the proxy gives you
  one public door      apps stay hidden inside
  https in one place   the apps speak plain http inside the server
  many apps, one IP    chosen by name or by path
  calm releases        change the app, visitors stay connected`,"Opening port 5000 to the internet as well. Then people can walk around the proxy.","Port 5000-ও internet-এ খোলা রাখা। তখন proxy এড়িয়ে ঢোকা যায়।","A normal (forward) proxy stands on whose side?","সাধারণ (forward) proxy কার পাশে থাকে?","On the visitor's side, for example in an office.","দর্শকের পাশে, যেমন অফিসে।",{lang:"text"}],
["Install Nginx on Ubuntu · Ubuntu-তে Nginx বসানো","Three commands: install, test, reload. Always test the config before you reload.","তিনটি command: install, test, reload। Reload-এর আগে সব সময় config test করুন।","Check the gas before you light the stove.","চুলা জ্বালানোর আগে গ্যাস দেখে নেওয়া।",r`sudo apt update
sudo apt install nginx
systemctl status nginx          # is it running?

sudo nginx -t                   # is the config correct?
sudo systemctl reload nginx     # use the new config, nobody is cut off

# where things are
#   /etc/nginx/nginx.conf            main file
#   /etc/nginx/sites-available/      your sites
#   /etc/nginx/sites-enabled/        links to the sites that are on
#   /var/log/nginx/                  access.log and error.log`,"Using restart for every change. A small typing mistake then stops the whole site.","প্রতি বদলে restart। ছোট ভুলেই তখন পুরো site বন্ধ।","reload or restart: which one keeps visitors connected?","reload না restart: কোনটিতে দর্শক সংযুক্ত থাকেন?","reload","reload",{lang:"bash"}],
["Your first site in Nginx · Nginx-এ প্রথম site","A server block is one site. listen is the port, server_name is the address, root is the folder.","একটি server block মানে একটি site। listen হলো port, server_name ঠিকানা, root হলো folder।","One flat in a building: door number, name plate, and the room behind it.","বাড়ির এক flat: দরজার নম্বর, নামফলক, ভেতরের ঘর।",r`# /etc/nginx/sites-available/asha
server {
    listen 80;
    server_name asha.test;

    root /var/www/shop;
    index index.html;

    location / {
        try_files $uri $uri/ =404;   # the file, then the folder, then 404
    }
    error_page 404 /404.html;
}

# turn it on:
# sudo ln -s /etc/nginx/sites-available/asha /etc/nginx/sites-enabled/`,"Forgetting the ; at the end of a line. nginx -t shows you the line.","লাইনের শেষে ; ভুলে যাওয়া। nginx -t লাইনটি দেখিয়ে দেয়।","The page gives 403 Forbidden. What do you check?","Page 403 Forbidden দেয়। কী দেখবেন?","Can the Nginx user read the folder, and is there an index file?","Nginx user folder পড়তে পারে কি, index file আছে কি?",nginx(r`lab("nginx -t", "curl -s http://asha.test/", "curl -s http://asha.test/cake", 'curl -s -o /dev/null -w "%{http_code}\\n" http://asha.test/cake')`)],
["Turn on IIS in Windows · Windows-এ IIS চালু","IIS is already inside Windows. You only switch it on. Then http://localhost shows a blue welcome page.","IIS Windows-এর ভেতরেই আছে। শুধু চালু করুন। তারপর http://localhost-এ নীল welcome page আসে।","A room in your house that was locked. You do not build it, you open it.","বাড়ির একটি তালা দেওয়া ঘর। বানাতে হয় না, খুলতে হয়।",r`# Windows Server, PowerShell as administrator
Install-WindowsFeature Web-Server -IncludeManagementTools

# Windows 10 or 11, for practice
Enable-WindowsOptionalFeature -Online -All -FeatureName IIS-WebServerRole, IIS-ManagementConsole

Get-Service W3SVC        # the IIS service, should be Running
inetmgr                  # opens IIS Manager`,"Practising on the live server. Use your own Windows PC first.","Live server-এ practice। আগে নিজের Windows PC নিন।","Which Windows service is IIS?","IIS কোন Windows service?","W3SVC, the World Wide Web Publishing Service.","W3SVC, World Wide Web Publishing Service।",steps(["Windows Server: Server Manager > Add roles and features > Web Server (IIS).","Windows 10 or 11: 'Turn Windows features on or off' > Internet Information Services.","Open a browser and go to http://localhost.","Open IIS Manager with the inetmgr command."],["Windows Server: Server Manager > Add roles and features > Web Server (IIS)।","Windows 10 বা 11: 'Turn Windows features on or off' > Internet Information Services।","Browser-এ http://localhost খুলুন।","inetmgr command দিয়ে IIS Manager খুলুন।"])],
["Your first site in IIS · IIS-এ প্রথম site","A site needs a name, a folder, an app pool and a binding. A binding is the port and the host name.","একটি site-এ লাগে নাম, folder, app pool ও binding। Binding হলো port ও host name।","Opening a shop: a name, a room, workers and an address.","দোকান খোলা: নাম, ঘর, কর্মী ও ঠিকানা।",r`Import-Module WebAdministration
New-Item C:\sites\shop -ItemType Directory
Set-Content C:\sites\shop\index.html "<h1>Asha Tea Shop</h1>"

New-WebAppPool -Name "shop"
New-Website -Name "shop" -PhysicalPath C:\sites\shop -ApplicationPool "shop" -Port 80 -HostHeader "asha.test"

Get-Website              # name, state, folder and binding`,"Putting your site inside the Default Web Site. Give each site its own app pool and folder.","নিজের site Default Web Site-এ রাখা। প্রতি site-কে নিজের app pool ও folder দিন।","Two sites use port 80. How does IIS choose?","দুই site-ই port 80-এ। IIS কীভাবে বাছে?","By the host name in the binding.","Binding-এর host name দেখে।",steps(["Make a folder and put index.html in it.","IIS Manager > right-click Sites > Add Website.","Write the site name and choose the folder.","Set the port and the host name.","Press OK and open the address in a browser."],["Folder বানিয়ে index.html রাখুন।","IIS Manager > Sites-এ right-click > Add Website।","Site-এর নাম লিখুন, folder বাছুন।","Port ও host name দিন।","OK চেপে browser-এ ঠিকানা খুলুন।"])],
  ],
  mid: [
["Which location wins? · কোন location জিতবে?","Nginx looks at all location rules and picks one: exact (=) first, then ^~, then the first matching pattern (~), then the longest beginning.","Nginx সব location দেখে একটি নেয়: আগে হুবহু (=), তারপর ^~, তারপর প্রথম মেলা pattern (~), শেষে সবচেয়ে লম্বা শুরু।","A post office: a full address wins over 'somewhere in this street'.","ডাকঘর: পুরো ঠিকানা 'এই রাস্তার কোথাও'-এর চেয়ে আগে।",r`server {
    listen 80;
    server_name asha.test;
    default_type text/plain;

    location = /            { return 200 "exact: only the home page\n"; }
    location ^~ /images/    { return 200 "^~: stop looking, no patterns\n"; }
    location ~ \.(png|css)$ { return 200 "pattern: ends with png or css\n"; }
    location /api/          { return 200 "beginning: starts with /api/\n"; }
    location /              { return 200 "everything else\n"; }
}`,"Thinking the order in the file decides. It does so only for patterns (~).","File-এর ক্রমে ঠিক হয় ভাবা। শুধু pattern (~)-এ ক্রম লাগে।","Which rule takes /api/logo.png?","/api/logo.png কোন নিয়মে যাবে?","The pattern. It comes before a normal beginning.","Pattern। সাধারণ শুরুর চেয়ে এটি আগে।",nginx(r`lab(*[f"curl -s http://asha.test{p}" for p in ("/", "/images/a.png", "/style.css", "/api/orders", "/api/logo.png", "/about")])`)],
["Nginx in front of a .NET app · .NET app-এর সামনে Nginx","proxy_pass sends the request to your app. The headers tell the app who the visitor is and that https was used.","proxy_pass request app-এ পাঠায়। Header app-কে জানায় দর্শক কে এবং https ছিল কি না।","A secretary passes a call and says: 'Mr Rafi, from Khulna'.","সহকারী ফোন দেওয়ার সময় বলেন: 'রাফি সাহেব, খুলনা থেকে'।",r`map $http_connection $connection_upgrade {
    "~*Upgrade" $http_connection;     # needed for SignalR and WebSocket
    default     keep-alive;
}
server {
    listen 80;
    server_name api.test;

    location / {
        proxy_pass         http://127.0.0.1:5000;
        proxy_http_version 1.1;
        proxy_set_header   Upgrade           $http_upgrade;
        proxy_set_header   Connection        $connection_upgrade;
        proxy_set_header   Host              $host;
        proxy_set_header   X-Forwarded-For   $proxy_add_x_forwarded_for;
        proxy_set_header   X-Forwarded-Proto $scheme;
    }
}
# In Program.cs, before the other middleware:
# app.UseForwardedHeaders(new ForwardedHeadersOptions {
#     ForwardedHeaders = ForwardedHeaders.XForwardedFor | ForwardedHeaders.XForwardedProto });`,"Leaving out the headers. Then every visitor looks like 127.0.0.1 and login links use http.","Header না দেওয়া। তখন সব দর্শক 127.0.0.1 দেখায়, login link http হয়।","Why does the app listen on 127.0.0.1 only?","App শুধু 127.0.0.1-এ শোনে কেন?","So only this server can reach it.","যাতে শুধু এই server-ই পৌঁছাতে পারে।",nginx(r`lab("curl -s http://api.test/orders/7")`,{note:standIn})],
["Keep the app running: systemd · App চালু রাখা: systemd","On Linux a service file starts your app with the server and starts it again after a crash.","Linux-এ service file server-এর সাথে app চালু করে, crash করলে আবার চালায়।","A night guard who wakes the baker, every day, also after a power cut.","রাতের পাহারাদার প্রতিদিন রুটিওয়ালাকে জাগান, বিদ্যুৎ গেলেও।",r`# /etc/systemd/system/shop.service
[Unit]
Description=Asha shop API

[Service]
WorkingDirectory=/var/www/shop-api
ExecStart=/usr/bin/dotnet /var/www/shop-api/Shop.dll
Restart=always
RestartSec=10
KillSignal=SIGTERM
User=www-data
Environment=ASPNETCORE_ENVIRONMENT=Production
Environment=ASPNETCORE_URLS=http://127.0.0.1:5000

[Install]
WantedBy=multi-user.target

# sudo systemctl daemon-reload
# sudo systemctl enable --now shop
# sudo systemctl status shop
# journalctl -u shop -f            watch the app's log`,"Starting the app by hand with dotnet run. It stops when you close the terminal.","হাতে dotnet run দিয়ে চালানো। Terminal বন্ধ করলেই থামে।","Why User=www-data and not root?","root নয়, User=www-data কেন?","If someone breaks into the app, they get very little power.","কেউ app-এ ঢুকে পড়লেও ক্ষমতা কম পায়।",{lang:"ini"}],
["Host a .NET app on IIS · IIS-এ .NET app","Install the .NET Hosting Bundle after IIS. It adds the module that lets IIS start your app. Then copy the publish folder.","IIS-এর পরে .NET Hosting Bundle install করুন। এটি এমন module দেয় যা দিয়ে IIS app চালায়। তারপর publish folder copy করুন।","A socket adapter: without it the plug does not fit the wall.","Socket adapter: এটি ছাড়া plug দেয়ালে ঢোকে না।",r`# on your PC
dotnet publish -c Release -o C:\out\shop

# on the server, as administrator, after installing the Hosting Bundle
net stop was /y
net start w3svc

# copy C:\out\shop to C:\sites\shop, then
Import-Module WebAdministration
New-WebAppPool -Name "shop"
Set-ItemProperty IIS:\AppPools\shop managedRuntimeVersion ""     # No Managed Code
New-Website -Name "shop" -PhysicalPath C:\sites\shop -ApplicationPool "shop" -Port 80 -HostHeader "shop.test"`,"Installing the Hosting Bundle before IIS. Then run its installer again to repair it.","IIS-এর আগে Hosting Bundle install করা। তখন installer আবার চালিয়ে repair করুন।","Do you need the .NET SDK on the server?","Server-এ কি .NET SDK লাগে?","No. The Hosting Bundle has the runtime. Build on your PC or in CI.","না। Hosting Bundle-এ runtime আছে। Build করুন নিজের PC বা CI-তে।",steps(["Turn on IIS.","Download and install the .NET Hosting Bundle for your .NET version.","Restart IIS with the two net commands.","Publish the app and copy the files.","Add the website and its app pool.","Open the address. If it fails, look in Event Viewer > Application."],["IIS চালু করুন।","আপনার .NET version-এর Hosting Bundle নামিয়ে install করুন।","দুটি net command দিয়ে IIS restart করুন।","App publish করে file copy করুন।","Website ও app pool যোগ করুন।","ঠিকানা খুলুন। না চললে Event Viewer > Application দেখুন।"])],
["App pools · App pool","An app pool is a separate process with its own Windows identity. If one app crashes, the other apps keep running.","App pool হলো নিজের Windows পরিচয়-সহ আলাদা process। এক app crash করলে অন্যগুলো চলতে থাকে।","Rooms with their own walls. A fire in one room does not burn the others.","আলাদা দেয়ালের ঘর। এক ঘরে আগুন লাগলে অন্যগুলো পোড়ে না।",r`Import-Module WebAdministration
Set-ItemProperty IIS:\AppPools\shop startMode AlwaysRunning
Set-ItemProperty IIS:\AppPools\shop processModel.idleTimeout ([TimeSpan]::Zero)

# let this pool write only to its own upload folder
icacls C:\sites\shop\uploads /grant "IIS AppPool\shop:(OI)(CI)M"

Get-ChildItem IIS:\AppPools        # name, state and sites
Restart-WebAppPool shop            # restart only this app`,"Giving Everyone full control to fix a permission error. Give only the pool, only that folder.","Permission error ঠিক করতে Everyone-কে full control। শুধু ওই pool-কে, শুধু ওই folder-এ দিন।","The first visit each morning is slow. Why?","প্রতিদিন সকালের প্রথম visit ধীর। কেন?","The pool went to sleep after 20 quiet minutes, the default idle time.","২০ মিনিট চুপ থাকায় pool ঘুমিয়েছে, এটিই default idle time।",{lang:"powershell"}],
["The web.config file · web.config file","dotnet publish makes web.config for you. It tells IIS how to start the app. inprocess is the fast default.","dotnet publish নিজেই web.config বানায়। এটি IIS-কে বলে app কীভাবে চালাবে। inprocess হলো দ্রুত default।","A note on the kitchen door: how to switch on the oven.","রান্নাঘরের দরজায় লেখা কাগজ: oven কীভাবে চালু করবেন।",r`<?xml version="1.0" encoding="utf-8"?>
<configuration>
  <location path="." inheritInChildApplications="false">
    <system.webServer>
      <handlers>
        <add name="aspNetCore" path="*" verb="*"
             modules="AspNetCoreModuleV2" resourceType="Unspecified" />
      </handlers>
      <aspNetCore processPath="dotnet" arguments=".\Shop.dll"
                  stdoutLogEnabled="false" stdoutLogFile=".\logs\stdout"
                  hostingModel="inprocess">
        <environmentVariables>
          <environmentVariable name="ASPNETCORE_ENVIRONMENT" value="Production" />
        </environmentVariables>
      </aspNetCore>
    </system.webServer>
  </location>
</configuration>`,"Leaving stdoutLogEnabled on true. The log grows until the disk is full.","stdoutLogEnabled true রেখে দেওয়া। Disk ভরা পর্যন্ত log বাড়ে।","Where should the database password go?","Database password কোথায় থাকবে?","Not in Git. Use an environment variable on the server or a secret store.","Git-এ নয়। Server-এর environment variable বা secret store।",{lang:"xml"}],
["Many sites on one server · এক server-এ অনেক site","The browser sends the site name in every request. The server picks the site by that name.","Browser প্রতি request-এ site-এর নাম পাঠায়। Server সেই নাম দেখে site বাছে।","One building with many offices. The guard asks: whom do you want to see?","এক building-এ অনেক অফিস। দারোয়ান জিজ্ঞেস করেন: কার কাছে যাবেন?",r`server {
    listen 80;
    server_name shop.test;
    root /var/www/shop;
}
server {
    listen 80;
    server_name asha.test;
    root /var/www/admin;
}
server {
    listen 80 default_server;      # any other name
    return 444;                    # close without an answer
}

# IIS does the same with the host name in each binding:
# New-WebBinding -Name "shop" -Port 80 -HostHeader "shop.test"`,"Having no default server. Then a strange name shows your first site.","Default server না রাখা। তখন অচেনা নামে আপনার প্রথম site দেখায়।","The site works on the server but not from your phone. What is missing?","Site server-এ চলে, phone থেকে না। কী নেই?","A DNS record for the name, or an open port in the firewall.","নামের DNS record, বা firewall-এ খোলা port।",nginx(r`lab("curl -s http://shop.test/", "curl -s http://asha.test/", "curl -sS http://127.0.0.1/ 2>&1")`)],
  ],
  adv: [
["HTTPS in Nginx · Nginx-এ HTTPS","A certificate proves the site's name and locks the traffic. Send every http visit to https.","Certificate site-এর নাম প্রমাণ করে ও data লুকায়। সব http visit https-এ পাঠান।","A sealed envelope with a stamp you can trust.","বিশ্বস্ত সিল দেওয়া বন্ধ খাম।",r`server {
    listen 80;
    server_name asha.test;
    return 301 https://$host$request_uri;
}
server {
    listen 443 ssl;
    server_name asha.test;

    ssl_certificate     /etc/nginx/certs/asha.pem;
    ssl_certificate_key /etc/nginx/certs/asha.key;
    ssl_protocols       TLSv1.2 TLSv1.3;
    add_header Strict-Transport-Security "max-age=31536000" always;

    root /var/www/shop;
}

# a free certificate that renews itself (needs a real domain):
# sudo apt install certbot python3-certbot-nginx
# sudo certbot --nginx -d example.com`,"Letting the certificate end. Test the renewal: sudo certbot renew --dry-run.","Certificate শেষ হতে দেওয়া। Renew test করুন: sudo certbot renew --dry-run।","Which file must stay secret?","কোন file গোপন রাখতে হবে?","The key file (asha.key).","Key file (asha.key)।",nginx(r`lab("curl -sI http://asha.test/menu.html | grep -iE 'HTTP|Location'", "curl -sI https://asha.test/menu.html | grep -iE 'HTTP|Strict' #! curl -skI https://asha.test/menu.html | grep -iE 'HTTP|Strict'", "openssl s_client -connect asha.test:443 | grep Protocol #! echo | openssl s_client -connect asha.test:443 2>/dev/null | grep -m1 -oE 'TLSv1.[23]'")`,{note:["The test uses a certificate made by ourselves. Browsers do not trust such a one, so use it only for practice.","Test-এ নিজেদের বানানো certificate। Browser তা বিশ্বাস করে না, শুধু practice-এ ব্যবহার করুন।"]})],
["HTTPS in IIS · IIS-এ HTTPS","Import the certificate into Windows, then add an https binding. SNI lets many https sites share one IP.","Certificate Windows-এ import করুন, তারপর https binding দিন। SNI দিয়ে এক IP-তে অনেক https site চলে।","The same sealed envelope, only a different post office.","একই সিল দেওয়া খাম, শুধু ডাকঘর আলাদা।",r`$password = Read-Host -AsSecureString "Certificate password"
$cert = Import-PfxCertificate C:\certs\shop.pfx -CertStoreLocation Cert:\LocalMachine\My -Password $password

Import-Module WebAdministration
New-WebBinding -Name "shop" -Protocol https -Port 443 -HostHeader "shop.test" -SslFlags 1    # 1 = SNI
(Get-WebBinding -Name "shop" -Protocol https).AddSslCertificate($cert.Thumbprint, "My")

# in Program.cs
# app.UseHsts();
# app.UseHttpsRedirection();`,"Leaving the .pfx file on the desktop of the server. Delete it after the import.",".pfx file server-এর desktop-এ ফেলে রাখা। Import-এর পর মুছুন।","Users see 'certificate name does not match'. Why?","User দেখেন 'certificate name does not match'। কেন?","The certificate is for another name, or the wrong site answered.","Certificate অন্য নামের, বা ভুল site উত্তর দিয়েছে।",steps(["Get a .pfx certificate from your company or a provider.","Import it for the Local Machine, store: Personal.","IIS Manager > site > Bindings > Add > https.","Write the host name, tick 'Require Server Name Indication'.","Choose the certificate and press OK.","Write the end date in the team calendar."],["কোম্পানি বা provider থেকে .pfx certificate নিন।","Local Machine-এ import করুন, store: Personal।","IIS Manager > site > Bindings > Add > https।","Host name লিখুন, 'Require Server Name Indication' টিক দিন।","Certificate বেছে OK চাপুন।","শেষ তারিখ দলের calendar-এ লিখুন।"])],
["Load balancing · Load balancing","Run the app on two or more ports or servers. Nginx shares the visitors and skips a copy that does not answer.","App দুই বা বেশি port বা server-এ চালান। Nginx দর্শক ভাগ করে দেয়, যে copy উত্তর দেয় না তাকে এড়ায়।","Three counters in a bank. If one closes, the queue goes to the other two.","Bank-এ তিন counter। একটি বন্ধ হলে লাইন বাকি দুটিতে যায়।",r`upstream shop_app {
    # least_conn;                 send to the least busy one
    # ip_hash;                    the same visitor always to the same one
    server 127.0.0.1:5000;
    server 127.0.0.1:5001;
    server 127.0.0.1:5002 backup;   # only when the others are down
}
server {
    listen 80;
    server_name api.test;
    location / {
        proxy_pass http://shop_app;
        proxy_next_upstream error timeout;
    }
}`,"Keeping login data in the memory of one copy. Use Redis or the database, so any copy can answer.","Login data এক copy-র memory-তে রাখা। Redis বা database নিন, তাহলে যেকোনো copy উত্তর দিতে পারে।","Two .NET copies: users are logged out at random. Why?","দুই .NET copy: user হঠাৎ logout হন। কেন?","Each copy has its own Data Protection keys. Share the keys between them.","প্রতি copy-র আলাদা Data Protection key। Key দুটির মধ্যে share করুন।",nginx(r`lab(*["curl -s http://api.test/ #! curl -s http://api.test/ | sed 's|,.*|}|'"] * 4, "stop 5000", *["curl -s http://api.test/ #! curl -s http://api.test/ | sed 's|,.*|}|'"] * 2, "stop 5001", "curl -s http://api.test/ #! curl -s http://api.test/ | sed 's|,.*|}|'", apps=(5000, 5001, 5002))`,{note:standIn})],
["Smaller and faster: gzip and cache · ছোট ও দ্রুত: gzip ও cache","gzip makes text smaller before sending. Cache tells the browser to keep a file and not ask again.","gzip পাঠানোর আগে লেখা ছোট করে। Cache browser-কে বলে file রেখে দিতে, আবার না চাইতে।","Fold the shirts to fit more in the bag, and do not buy the same map twice.","জামা ভাঁজ করলে ব্যাগে বেশি ধরে, আর একই map দুবার কেনেন না।",r`server {
    listen 80;
    server_name asha.test;
    root /var/www/shop;

    gzip on;
    gzip_types text/css application/javascript application/json;
    gzip_min_length 1000;

    location ~* \.(css|js|png|webp|woff2)$ {
        expires 30d;
        add_header Cache-Control "public";
    }
    location / {
        add_header Cache-Control "no-cache";    # HTML: ask each time if it changed
    }
}`,"A long cache on a file whose name never changes. Visitors keep the old one. Put a version in the name: app.8f3a.css.","নাম না বদলানো file-এ লম্বা cache। দর্শক পুরোনোটাই পান। নামে version দিন: app.8f3a.css।","Should you gzip photos?","ছবি কি gzip করবেন?","No. JPG, PNG and WebP are already small inside.","না। JPG, PNG, WebP আগেই ভেতরে ছোট করা।",nginx(r`lab("curl -s http://asha.test/style.css | wc -c", "curl -s -H 'Accept-Encoding: gzip' http://asha.test/style.css | wc -c", "curl -sI http://asha.test/style.css | grep -i cache", "curl -sI http://asha.test/ | grep -i cache")`,{note:["This test file repeats one line, so it shrinks a lot. Real CSS often shrinks to about a quarter.","এই test file-এ একই লাইন বারবার, তাই খুব ছোট হয়। আসল CSS প্রায়ই চার ভাগের এক ভাগ হয়।"]})],
["Protect the site · Site রক্ষা","Limit how fast one visitor can ask, limit the upload size, hide the version and add safety headers.","একজন কত দ্রুত request করবেন, upload কত বড় হবে তার সীমা দিন, version লুকান, নিরাপত্তার header দিন।","A shop with one entrance, a guard, and a rule for big bags.","এক দরজার দোকান, দারোয়ান, আর বড় ব্যাগের নিয়ম।",r`limit_req_zone $binary_remote_addr zone=login:10m rate=1r/s;

server {
    listen 80;
    server_name api.test;
    server_tokens off;                     # do not show the version
    client_max_body_size 2m;               # biggest upload

    add_header X-Content-Type-Options "nosniff" always;
    add_header X-Frame-Options "DENY" always;

    location /login {
        limit_req zone=login burst=2 nodelay;
        limit_req_status 429;
        proxy_pass http://127.0.0.1:5000;
    }
    location ~ /\.  { deny all; }          # .git, .env and other hidden files
    location /      { proxy_pass http://127.0.0.1:5000; }
}`,"Limiting by IP behind another proxy. Everyone then has the same IP and all are blocked.","অন্য proxy-র পেছনে IP দিয়ে সীমা। তখন সবার IP এক, সবাই আটকে যান।","What does code 429 mean?","429 code মানে কী?","Too many requests. Wait and try again.","অতিরিক্ত request। অপেক্ষা করে আবার চেষ্টা করুন।",nginx(r`lab(r"""for i in 1 2 3 4 5; do curl -s -o /dev/null -w "%{http_code} " http://api.test/login; done""", 'curl -s -o /dev/null -w "%{http_code}\\n" http://api.test/.env', 'curl -s -o /dev/null -w "%{http_code}\\n" --data-binary @3mb.bin http://api.test/upload #! head -c 3000000 /dev/zero > 3mb.bin; curl -s -o /dev/null -w "%{http_code}\\n" --data-binary @3mb.bin http://api.test/upload', "curl -sI http://api.test/login | grep -iE 'server|x-' #! sleep 3; curl -s -D - -o /dev/null http://api.test/login | grep -iE '^(server|x-)'")`,{note:standIn})],
["Redirect and limits in IIS · IIS-এ redirect ও সীমা","The free URL Rewrite module does in IIS what rewrite rules do in Nginx. Limits and headers also go in web.config.","বিনামূল্যের URL Rewrite module IIS-এ সেই কাজ করে যা Nginx-এ rewrite করে। সীমা ও header-ও web.config-এ দেওয়া যায়।","The same rules of the shop, written in another language.","দোকানের একই নিয়ম, অন্য ভাষায় লেখা।",r`<system.webServer>
  <rewrite>
    <rules>
      <rule name="Go to https" stopProcessing="true">
        <match url="(.*)" />
        <conditions>
          <add input="{HTTPS}" pattern="off" ignoreCase="true" />
        </conditions>
        <action type="Redirect" url="https://{HTTP_HOST}/{R:1}" redirectType="Permanent" />
      </rule>
    </rules>
  </rewrite>
  <security>
    <requestFiltering removeServerHeader="true">
      <requestLimits maxAllowedContentLength="2097152" />   <!-- 2 MB -->
    </requestFiltering>
  </security>
  <httpProtocol>
    <customHeaders>
      <remove name="X-Powered-By" />
      <add name="X-Content-Type-Options" value="nosniff" />
    </customHeaders>
  </httpProtocol>
</system.webServer>`,"Using <rewrite> without installing the URL Rewrite module. The whole site gives error 500.19.","URL Rewrite module ছাড়া <rewrite> লেখা। পুরো site-এ 500.19 error আসে।","IIS has no built-in reverse proxy. What do people add?","IIS-এ reverse proxy শুরু থেকে নেই। কী যোগ করা হয়?","Application Request Routing (ARR) with URL Rewrite.","URL Rewrite-এর সাথে Application Request Routing (ARR)।",{lang:"xml",note:["This is a part of web.config. Put it inside the <configuration> tag. It was not run on this site.","এটি web.config-এর অংশ। <configuration> tag-এর ভেতরে দিন। এই site-এ চালানো হয়নি।"]}],
  ],
  job: [
["Release without stopping the site · Site না থামিয়ে release","Keep the old copy running, start the new copy beside it, test it, then point the visitors to it. Going back is one line.","পুরোনো copy চালু রেখে পাশে নতুনটি চালান, test করুন, তারপর দর্শক সেদিকে পাঠান। ফিরে যাওয়া এক লাইনের কাজ।","Build the new bridge beside the old one, then move the traffic.","পুরোনো সেতুর পাশে নতুন সেতু বানিয়ে তারপর গাড়ি ঘোরানো।",r`upstream live {
    server 127.0.0.1:5000;       # blue: old version. green is on 5001
}
server {
    listen 80;
    server_name api.test;
    location / { proxy_pass http://live; }
}

# 1. start the new version on port 5001
# 2. test it:   curl http://127.0.0.1:5001/health
# 3. change 5000 to 5001 above, then: sudo nginx -t && sudo nginx -s reload
# 4. watch the logs. Trouble? change it back and reload

# IIS, simple way: put a file app_offline.htm in the site folder.
# The app stops, visitors see that page, you copy the files, then delete it.`,"A database change that the old version cannot read. Then you cannot go back.","Database-এ এমন বদল যা পুরোনো version পড়তে পারে না। তখন ফেরা যায় না।","Why does IIS say 'file is in use' when you copy a DLL?","DLL copy করতে IIS 'file is in use' বলে কেন?","The running app holds it. Use app_offline.htm or stop the app pool first.","চালু app সেটি ধরে আছে। app_offline.htm দিন বা আগে app pool থামান।",nginx(r`lab("curl -s http://api.test/ #! curl -s http://api.test/ | sed 's|,.*|}|'", "curl -s http://127.0.0.1:5001/health #! curl -s http://127.0.0.1:5001/health | cut -c1-31", "replace 5000; => 5001;", "curl -s http://api.test/ #! curl -s http://api.test/ | sed 's|,.*|}|'", apps=(5000, 5001))`,{note:standIn})],
["Read the logs · Log পড়া","access.log has one line for each request. error.log says what went wrong. In IIS, look in inetpub\\logs and in Event Viewer.","access.log-এ প্রতি request-এর এক লাইন। error.log বলে কী ভুল হলো। IIS-এ দেখুন inetpub\\logs ও Event Viewer।","The visitor book at the gate, and the guard's list of problems.","গেটের অতিথি খাতা, আর দারোয়ানের সমস্যার তালিকা।",r`import re
from collections import Counter

log = """203.0.113.5 - - [23/Dec/2026:10:01:02 +0600] "GET / HTTP/1.1" 200 612
203.0.113.5 - - [23/Dec/2026:10:01:03 +0600] "GET /api/orders HTTP/1.1" 502 157
198.51.100.9 - - [23/Dec/2026:10:01:04 +0600] "GET /.env HTTP/1.1" 403 153
198.51.100.9 - - [23/Dec/2026:10:01:04 +0600] "GET /wp-login.php HTTP/1.1" 404 153
198.51.100.9 - - [23/Dec/2026:10:01:05 +0600] "GET /admin.php HTTP/1.1" 404 153
203.0.113.7 - - [23/Dec/2026:10:01:09 +0600] "GET /api/orders HTTP/1.1" 502 157"""

line = re.compile(r'^(\S+).*?"(\S+) (\S+) [^"]*" (\d{3})')
rows = [line.match(x).groups() for x in log.splitlines()]

print("codes: ", dict(Counter(code for *_, code in rows)))
print("broken:", Counter(path for _, _, path, code in rows if code >= "500").most_common(1))
bad = Counter(ip for ip, _, _, code in rows if code in ("403", "404"))
print("looks like a scanner:", [ip for ip, n in bad.items() if n >= 3])

# live on the server:   tail -f /var/log/nginx/access.log /var/log/nginx/error.log
# IIS:                  C:\inetpub\logs\LogFiles\W3SVC1`,"Looking only at the app's log. If the proxy could not reach the app, the app knows nothing.","শুধু app-এর log দেখা। Proxy app-এ পৌঁছাতে না পারলে app কিছুই জানে না।","Someone asks for /wp-login.php on your .NET site. Is it a problem?","কেউ .NET site-এ /wp-login.php চাইছে। এটি কি সমস্যা?","Usually a robot looking for weak sites. A 404 is the right answer.","সাধারণত দুর্বল site খোঁজা robot। 404-ই ঠিক উত্তর।"],
["Error codes: where to look · Error code: কোথায় দেখবেন","The code tells you which part is broken. 502 and 504 are about the app behind the proxy. 500.xx codes in IIS are about starting the app.","Code বলে কোন অংশ নষ্ট। 502 ও 504 proxy-র পেছনের app নিয়ে। IIS-এর 500.xx app চালু হওয়া নিয়ে।","A doctor's chart: the pain in one place points to one organ.","ডাক্তারের chart: ব্যথার জায়গা দেখে অঙ্গ চেনা যায়।",r`server {
    listen 80;
    server_name api.test;
    location /dead/ { proxy_pass http://127.0.0.1:5999; }   # nothing runs there
    location /slow/ {
        proxy_pass http://127.0.0.1:5000;
        proxy_read_timeout 1s;                             # the app needs 3 seconds
    }
}
# Nginx
#   502  the app is not running, or the port is wrong
#   504  the app is too slow: fix the slow query before you raise the time
#   413  the upload is bigger than client_max_body_size
# IIS
#   503     the app pool is stopped
#   500.19  web.config is wrong, or the Hosting Bundle is missing
#   500.30  the app failed while starting: see Event Viewer
#   500.0   often a missing .NET runtime
#   403.14  the folder has no app or no index file`,"Raising the timeout when you see 504. The slow query is still there.","504 দেখে timeout বাড়ানো। ধীর query থেকেই যায়।","IIS shows 500.30 and nothing else. What is the fastest test?","IIS শুধু 500.30 দেখায়। সবচেয়ে দ্রুত test কী?","Run dotnet Shop.dll in the site folder and read the error.","Site folder-এ dotnet Shop.dll চালিয়ে error পড়ুন।",nginx(r`import re
lab('curl -s -o /dev/null -w "%{http_code}\\n" http://api.test/dead/', 'curl -s -o /dev/null -w "%{http_code}\\n" http://api.test/slow/', r"""tail -2 /var/log/nginx/error.log #! sed -E 's/^.*\] [0-9#]+: \*[0-9]+ //; s/, client.*//' error.log | tail -2""")`)],
["Nginx or IIS? The go-live list · Nginx না IIS? Live-এর তালিকা","Both are good. Choose the one your team can look after. Banks here often use Windows, so IIS is common. Linux and containers mostly use Nginx.","দুটিই ভালো। আপনার দল যেটি সামলাতে পারে সেটি নিন। এখানকার bank-এ Windows বেশি, তাই IIS প্রচলিত। Linux ও container-এ বেশি Nginx।","A bus or a train: both arrive. Look at which station is near you.","বাস বা train: দুটিই পৌঁছায়। কাছের station কোনটি দেখুন।",r`                     Nginx                     IIS
Runs on              Linux (best), Windows     Windows only
Settings             text files                window, PowerShell, web.config
Starts the .NET app  no, systemd does it       yes, with the Hosting Bundle
Reverse proxy        built in                  needs ARR + URL Rewrite
Windows login        hard                      easy
Cost                 free                      part of the Windows licence
Free certificate     certbot                   a tool such as win-acme`,"Going live on Thursday evening. If it breaks, nobody is there on Friday.","বৃহস্পতিবার সন্ধ্যায় live করা। ভাঙলে শুক্রবার কেউ নেই।","Can you use both together?","দুটি কি একসাথে ব্যবহার করা যায়?","Yes. Nginx in front, IIS on Windows servers behind it.","হ্যাঁ। সামনে Nginx, পেছনে Windows server-এ IIS।",{lang:"text",steps:["https works and http goes to https.","The certificate renews itself, or a date is in the calendar.","Only ports 80 and 443 are open. Remote login is limited.","Environment is Production and no detailed errors are shown.","Secrets are not in Git and not in the site folder.","The app starts by itself after a server restart. Test it.","Logs are kept and old ones are deleted.","There is a database backup, and you have tried to restore it.","You wrote down how to go back to the old version."],stepsBn:["https চলে, http থেকে https-এ যায়।","Certificate নিজে renew হয়, বা তারিখ calendar-এ আছে।","শুধু port 80 ও 443 খোলা। Remote login সীমিত।","Environment Production, বিস্তারিত error দেখায় না।","Secret Git-এ নেই, site folder-এও নেই।","Server restart-এর পর app নিজে চালু হয়। Test করুন।","Log থাকে, পুরোনোগুলো মোছে।","Database backup আছে, restore করে দেখেছেন।","পুরোনো version-এ ফেরার নিয়ম লেখা আছে।"]}],
["Hosting interview practice · Hosting interview অনুশীলন","Interviewers like to break things in words: 'the site shows 502, what now?'. Go step by step from outside to inside.","Interview-এ কথায় site ভাঙা হয়: 'site 502 দেখায়, এখন কী?'। বাইরে থেকে ভেতরে ধাপে ধাপে যান।","A plumber follows the pipe from the tap to the tank.","Plumber কল থেকে tank পর্যন্ত pipe ধরে এগোন।",r`1. What is a reverse proxy?
   A server in front of the app: https, files, limits, sharing the load.
2. The site shows 502. What do you do?
   Is the app running? Right port? curl it on the server. Read error.log.
3. reload or restart in Nginx?
   reload: tests the config and cuts nobody off.
4. Why must the app pool be 'No Managed Code'?
   .NET Core starts its own runtime. IIS does not need to load the old one.
5. In-process or out-of-process in IIS?
   In-process runs inside the IIS worker and is faster. It is the default.
6. How do two sites share one IP and port 443?
   SNI: the browser says the name before the certificate is chosen.
7. How do you release without stopping?
   Two copies, test the new one, switch the proxy, keep the old one ready.
8. How does the app know the real visitor IP?
   X-Forwarded-For from the proxy, and UseForwardedHeaders in the app.`,"Answering 'I restart the server'. Find the reason first, then fix that.","'Server restart করি' বলা। আগে কারণ খুঁজুন, তারপর সেটি ঠিক করুন।","The site is fine for you but not for one customer. What do you ask?","Site আপনার কাছে ঠিক, এক customer-এর কাছে না। কী জিজ্ঞেস করবেন?","The exact time, the address, the error text and their network. Then find their line in the log.","ঠিক সময়, ঠিকানা, error-এর লেখা ও network। তারপর log-এ তাঁর লাইন খুঁজুন।",{lang:"text"}],
  ],
};
