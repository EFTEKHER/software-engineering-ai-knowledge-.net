# Parcel delivery

A full-stack project: `server` (Node 26, Express, MongoDB) and `app` (Flutter, customer and rider in one app).
The lessons explain every part, in English and Bangla: https://dotnet-mastery.vercel.app/#learn/parcel and https://dotnet-mastery.vercel.app/#learn/parcelapp

```bash
# database, once
docker run -d -p 27017:27017 --name mg mongo:8 --replSet rs0
docker exec mg mongosh --eval "rs.initiate({_id:'rs0',members:[{_id:0,host:'localhost:27017'}]})"

# server
cd server && npm ci && cp .env.example .env && npm run dev      # http://localhost:3000
npm test

# app
cd ../app && flutter pub get
flutter test --exclude-tags server
flutter test --tags server                                      # the server must be running
flutter build web --base-href /app/ --dart-define=API_URL=/api/ && cp -r build/web ../server/public/app     # http://localhost:3000/app/
flutter run --dart-define=API_URL=http://10.0.2.2:3000/api/     # Android emulator, after: flutter create --platforms android,ios .

# everything in Docker, two servers behind Nginx
JWT_KEY=$(openssl rand -hex 32) docker compose up -d --build     # http://localhost:8091
node server/simulate.js http://localhost:8091
```
