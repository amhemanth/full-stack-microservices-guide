# Lab 07: Serving Angular via nginx/Apache

**⏱️ Estimated Time:** 60 minutes  
**🎯 Difficulty:** Intermediate  
**📚 Chapter:** 3 - Deployment Infrastructure

---

## 🎯 Learning Objectives
By completing this lab, you will:

1. ✅ Build Angular application for production
2. ✅ Configure nginx to serve Angular SPA
3. ✅ Configure Apache to serve Angular SPA
4. ✅ Implement client-side routing fallback
5. ✅ Set up caching and compression
6. ✅ Deploy to production server

---

## 📁 Lab Structure
```
lab-07-angular-nginx/
├── README.md (this file)
├── starter/
│   ├── angular-app/ (sample Angular project)
│   └── nginx.conf (template)
└── solution/
    ├── nginx.conf (complete)
    ├── apache.conf (complete)
    └── .htaccess (for Apache)
```

---

## 🛠️ Prerequisites
- Angular CLI installed (`npm install -g @angular/cli`)
- nginx or Apache installed
- Basic understanding of web servers

---

## 🚀 Steps

### 1. Build Angular Application for Production
```cmd
cd angular-app
ng build --configuration production

# Output will be in dist/angular-app/
```

**What happens:**
- Code is minified and tree-shaken
- Files are hashed for cache busting
- Bundle size is optimized

### 2. Configure nginx to Serve Angular

**nginx.conf:**
```nginx
server {
    listen 80;
    server_name example.com;
    root /var/www/angular-app/dist;
    index index.html;

    # Client-side routing fallback
    location / {
        try_files $uri $uri/ /index.html;
    }

    # Cache static assets
    location ~* \.(jpg|jpeg|png|gif|ico|svg|css|js|woff|woff2|ttf|eot)$ {
        expires 1y;
        add_header Cache-Control "public, immutable";
    }

    # No cache for index.html
    location = /index.html {
        add_header Cache-Control "no-cache, must-revalidate";
    }

    # Enable gzip compression
    gzip on;
    gzip_types text/plain text/css application/json application/javascript text/xml application/xml text/javascript;
    gzip_min_length 1000;
}
```

### 3. Configure Apache to Serve Angular

**apache.conf:**
```apache
<VirtualHost *:80>
    ServerName example.com
    DocumentRoot /var/www/angular-app/dist

    <Directory /var/www/angular-app/dist>
        Options -Indexes +FollowSymLinks
        AllowOverride All
        Require all granted

        # Client-side routing fallback
        RewriteEngine On
        RewriteBase /
        RewriteRule ^index\.html$ - [L]
        RewriteCond %{REQUEST_FILENAME} !-f
        RewriteCond %{REQUEST_FILENAME} !-d
        RewriteRule . /index.html [L]
    </Directory>

    # Enable compression
    <IfModule mod_deflate.c>
        AddOutputFilterByType DEFLATE text/html text/plain text/xml text/css application/javascript
    </IfModule>

    # Cache static assets
    <IfModule mod_expires.c>
        ExpiresActive On
        ExpiresByType image/jpg "access plus 1 year"
        ExpiresByType image/jpeg "access plus 1 year"
        ExpiresByType image/png "access plus 1 year"
        ExpiresByType text/css "access plus 1 year"
        ExpiresByType application/javascript "access plus 1 year"
    </IfModule>
</VirtualHost>
```

**.htaccess (alternative):**
```apache
<IfModule mod_rewrite.c>
    RewriteEngine On
    RewriteBase /
    RewriteRule ^index\.html$ - [L]
    RewriteCond %{REQUEST_FILENAME} !-f
    RewriteCond %{REQUEST_FILENAME} !-d
    RewriteRule . /index.html [L]
</IfModule>
```

### 4. Deploy to Server
```cmd
# Copy build files to server
scp -r dist/angular-app/* user@server:/var/www/angular-app/dist/

# Restart nginx
sudo systemctl restart nginx

# Or restart Apache
sudo systemctl restart apache2
```

### 5. Verify Deployment
- Navigate to `http://example.com`
- Test client-side routing (navigate to different routes)
- Check browser Network tab for cache headers
- Verify gzip compression is working

---

## 🧪 Testing Checklist
- [ ] Homepage loads correctly
- [ ] Client-side routing works (refresh on any route)
- [ ] Static assets are cached (check Cache-Control headers)
- [ ] Gzip compression is enabled (check Content-Encoding)
- [ ] No 404 errors for routes

---

## 🗣️ Interview Prompts
- How do you handle client-side routing in SPAs?
- Why separate caching strategies for index.html vs assets?
- How does gzip compression improve performance?

---
## 🔗 Chapter Cross-Link

This lab complements Chapter 3:
- `book/chapters/part-01-foundations/ch03-deployment-infrastructure.md` – serving SPAs, reverse proxy considerations.
- `book/labs/lab-05-nginx-reverse-proxy/` – nginx reverse proxy for APIs.

**Next:** Try Lab 08 for API Gateway/BFF setup.
