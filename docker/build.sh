set -eu

echo Build gene.iobio version $GENE_VERSION as user $USER

git clone -b $GENE_VERSION --depth 1 https://github.com/iobio/gene.iobio

cd gene.iobio

cp /build/.env ./

npm install

NODE_ENV=production npm run build

rm -rf /build/*

mkdir -p /build/js/
mkdir -p /build/app/
mkdir -p /build/dist/

cp ./server/views/index.html /build/index.html
cp -r ./client/data/ /build/data/
cp -r ./client/assets/ /build/assets/
cp -r ./client/js/thirdparty/ /build/js/
cp -r ./client/app/third-party/ /build/app/
# Vite also writes build.css and an assets/ folder (images, fonts) next to build.js
cp -r ./client/dist/. /build/dist/

chown -R $USER /build/*
