<!DOCTYPE html>
<html lang="id">
<head>
<meta charset="UTF-8" />
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover, user-scalable=no" />
<title>Seventylab — Beranda</title>
<meta name="description" content="Belajar trading XAUUSD secara terstruktur: market structure, smart money concept, hingga eksekusi & psikologi." />

<!-- PWA -->
<link rel="manifest" href="manifest.json" />
<meta name="theme-color" content="#0B0B0C" />
<meta name="mobile-web-app-capable" content="yes" />
<meta name="apple-mobile-web-app-capable" content="yes" />
<meta name="apple-mobile-web-app-status-bar-style" content="black-translucent" />
<meta name="apple-mobile-web-app-title" content="Seventylab" />
<link rel="apple-touch-icon" href="icons/icon-180.png" />
<link rel="icon" href="icons/icon-192.png" />

<link rel="preconnect" href="https://fonts.googleapis.com" />
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin />
<link href="https://fonts.googleapis.com/css2?family=Plus+Jakarta+Sans:ital,wght@0,400;0,500;0,600;0,700;0,800;1,500&display=swap" rel="stylesheet" />
<link rel="stylesheet" href="css/styles.css" />
</head>
<body>

  <div class="drawer-backdrop" id="drawerBackdrop"></div>
  <aside class="drawer" id="drawerEl">
    <div class="sidebar" id="drawerMount" style="height:auto;"></div>
  </aside>

  <div class="app">
    <aside class="sidebar" id="sidebarMount"></aside>

    <div class="main">
      <header class="topbar" id="topbarMount"></header>

      <main class="content">
        <div class="layout-2col" style="margin-top:0;">
          <div>
            <div id="heroMount"></div>
            <div id="statsMount"></div>
            <div class="grid-2" style="margin-top:20px;">
              <div id="recentMount"></div>
              <div id="roadmapMount"></div>
            </div>
            <div id="quickMount" style="margin-top:26px;"></div>
          </div>
          <div id="railMount"></div>
        </div>
      </main>
    </div>
  </div>

  <nav class="bottomnav" id="bottomnavMount"></nav>

  <script src="js/icons.js"></script>
  <script src="js/data.js"></script>
  <script src="js/shell.js"></script>
  <script src="js/dashboard.js"></script>
  <script src="js/pwa.js"></script>
</body>
</html>
