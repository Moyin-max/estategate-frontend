#!/bin/bash
# Run once in your project root: bash scaffold.sh
mkdir -p src/{css,js/{components,services,mock},pages/{auth,resident,guard,admin}} public/images

touch src/css/input.css
touch src/js/{main.js,router.js}
touch src/js/components/{button.js,input.js,badge.js,bottom-nav.js,visitor-item.js}
touch src/js/services/{api.js,auth.js,socket.js}
touch src/js/mock/{passes.json,visitors.json,user.json}
touch src/pages/auth/{splash,signup,login}.html
touch src/pages/resident/{dashboard,create-pass,qr-pass,approve-visitor,history}.html
touch src/pages/guard/{scan,visitor-approved,visitors-inside}.html
touch src/pages/admin/{blocked-visitors,estate-settings}.html

cat > src/css/input.css << 'CSS'
@tailwind base;
@tailwind components;
@tailwind utilities;
CSS

npm init -y
npm install -D tailwindcss@3
echo "Add to package.json scripts: \"dev\": \"tailwindcss -i ./src/css/input.css -o ./public/output.css --watch\""
