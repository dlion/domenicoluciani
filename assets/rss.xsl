<?xml version="1.0" encoding="UTF-8"?>
<xsl:stylesheet version="1.0" xmlns:xsl="http://www.w3.org/1999/XSL/Transform" xmlns:atom="http://www.w3.org/2005/Atom">
  <xsl:output method="html" encoding="UTF-8"/>
  <xsl:template match="/rss">
    <html lang="en">
      <head>
        <title>RSS · <xsl:value-of select="channel/title"/></title>
        <meta name="viewport" content="width=device-width, initial-scale=1"/>
        <link rel="stylesheet" href="/assets/css/main.css?v=46"/>
        <link rel="stylesheet" href="/assets/css/rss.css"/>
        <script>try { document.documentElement.dataset.theme = localStorage.getItem("appearance") || localStorage.getItem("theme") || (matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light"); } catch (e) {}</script>
      </head>
      <body>
        <main class="wrap feed-sheet">
          <a href="/">← <xsl:value-of select="channel/title"/></a>
          <h1>Tech Garden · RSS</h1>
          <p>Paste this address into your reader or <a href="/rss/">choose a reader</a>.</p>
          <strong><xsl:value-of select="channel/atom:link/@href"/></strong>
          <ol class="feed-list">
            <xsl:for-each select="channel/item">
              <li><a href="{link}"><time><xsl:value-of select="substring(pubDate, 6, 11)"/></time><span><xsl:value-of select="title"/></span></a></li>
            </xsl:for-each>
          </ol>
        </main>
      </body>
    </html>
  </xsl:template>
</xsl:stylesheet>
