// chanceify™ song page: a Cloudflare Worker that makes the link "Copy the song
// for Discord" gives out. Discord, and anyone who opens it, sees the cover,
// the song, and a button that opens it in Spotify. No keys, no secrets.
//
//   https://<your-worker>.workers.dev/t/<spotify track id>?t=<title>&a=<artist>
//
// The cover comes from Spotify's public oEmbed. The title and artist come from
// the link itself (chanceify puts them there), with oEmbed as the fallback.

// chance's dog, the same picture as on the main website.
const ICONS = ["data:image/png;base64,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"];

const VERSION = "worker 10";
// One worker, four kinds of page: /t/ song, /a/ artist, /p/ playlist, /u/ profile.
const KIND = { t: "track", a: "artist", p: "playlist", u: "user" };
const WORDS = { t: "A song", a: "An artist", p: "A playlist", u: "A profile" };
const esc = (s) =>
  String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));

export default {
  async fetch(request) {
    const url = new URL(request.url);
    // The cover, passed through from this address so the swirl behind the page
    // is allowed to read its pixels (Spotify's picture server does not allow it).
    const cover = url.pathname.match(/^\/c\/(?:([tapu])\/)?([A-Za-z0-9._-]{2,40})$/);
    if (cover) {
      try {
        const meta = await fetch(
          "https://open.spotify.com/oembed?url=" + encodeURIComponent("https://open.spotify.com/" + KIND[cover[1] || "t"] + "/" + cover[2]),
          { cf: { cacheTtl: 3600, cacheEverything: true } },
        );
        const thumb = (await meta.json()).thumbnail_url;
        if (typeof thumb === "string" && /^https:\/\/i\.scdn\.co\//.test(thumb)) {
          // oEmbed hands back a 300 px picture; the 640 px one sits at the same
          // address with a different prefix. Fall back if it is not there.
          let picture = await fetch(big(thumb), { cf: { cacheTtl: 86400, cacheEverything: true } });
          if (!picture.ok) picture = await fetch(thumb, { cf: { cacheTtl: 86400, cacheEverything: true } });
          if (picture.ok) {
            return new Response(picture.body, {
              headers: {
                "content-type": picture.headers.get("content-type") || "image/jpeg",
                "access-control-allow-origin": "*",
                "cache-control": "public, max-age=86400",
              },
            });
          }
        }
      } catch (_) {}
      return new Response("", { status: 404 });
    }
    if (url.pathname === "/version") {
      return new Response(JSON.stringify({ worker: VERSION }), { headers: { "content-type": "application/json", "access-control-allow-origin": "*", "cache-control": "no-store" } });
    }
    // /find?a=<artist>&t=<song>: a page made from names alone, for the browser
    // extension, which knows a song's name but not its Spotify id.
    if (url.pathname === "/find") {
      const a = (url.searchParams.get("a") || "").slice(0, 150);
      const t = (url.searchParams.get("t") || "").slice(0, 150);
      if (a || t) {
        // A picture from the iTunes catalogue (free, no key), when it knows the song.
        let image = "";
        try {
          const term = encodeURIComponent((t ? a + " " + t : a).trim());
          const found = await fetch(
            "https://itunes.apple.com/search?media=music&limit=1&entity=" + (t ? "song" : "album") + "&term=" + term,
            { cf: { cacheTtl: 86400, cacheEverything: true } },
          );
          const art = (await found.json()).results?.[0]?.artworkUrl100;
          if (typeof art === "string" && /^https:\/\/[a-z0-9.-]+\.mzstatic\.com\//.test(art)) {
            image = url.origin + "/f?u=" + encodeURIComponent(art.replace(/\/\d+x\d+bb\./, "/1000x1000bb."));
          }
        } catch (_) {}
        return new Response(page({ title: t || a, artist: t ? a : "", id: null, image, find: t ? "play" : "artist" }), html());
      }
    }
    // The picture itself, passed through so the swirl may read its pixels.
    if (url.pathname === "/f") {
      const wanted = url.searchParams.get("u") || "";
      if (/^https:\/\/[a-z0-9.-]+\.mzstatic\.com\//.test(wanted)) {
        try {
          const picture = await fetch(wanted, { cf: { cacheTtl: 86400, cacheEverything: true } });
          if (picture.ok) {
            return new Response(picture.body, {
              headers: {
                "content-type": picture.headers.get("content-type") || "image/jpeg",
                "access-control-allow-origin": "*",
                "cache-control": "public, max-age=86400",
              },
            });
          }
        } catch (_) {}
      }
      return new Response("", { status: 404 });
    }
    const match = url.pathname.match(/^\/([tapu])\/([A-Za-z0-9._-]{2,40})\/?$/);
    if (!match) {
      return new Response(page({ title: "chanceify™", artist: "A Spotify player by chance", id: null }), html());
    }
    const kind = match[1];
    const id = match[2];
    let title = (url.searchParams.get("t") || "").slice(0, 150);
    const artist = (url.searchParams.get("a") || "").slice(0, 150);
    let image = "";
    // A profile has no public picture lookup, so chanceify sends the account's own.
    const given = url.searchParams.get("i") || "";
    // Only a picture from Spotify's own image hosts, so the page can't be
    // made to show anyone's picture under this address.
    if (kind === "u" && /^https:\/\/(i\.scdn\.co|[a-z0-9.-]+\.spotifycdn\.com|[a-z0-9.-]+\.fbcdn\.net|platform-lookaside\.fbsbx\.com)\/[^\s"'<>]{1,480}$/.test(given)) image = given;
    if (kind === "u" && title && !/profile$/i.test(title)) title = title + "'s profile";
    try {
      const res = await fetch(
        "https://open.spotify.com/oembed?url=" + encodeURIComponent("https://open.spotify.com/" + KIND[kind] + "/" + id),
        { cf: { cacheTtl: 3600, cacheEverything: true } },
      );
      if (res.ok) {
        const data = await res.json();
        if (!image) image = big(data.thumbnail_url || "");
        if (!title) title = data.title || "";
      }
    } catch (_) {}
    return new Response(page({ title: title || WORDS[kind], artist, id, image, kind }), html());
  },
};

const html = () => ({ headers: { "content-type": "text/html; charset=utf-8", "cache-control": "no-cache" } });

// Last.fm spells spaces as + in its addresses. With no artist to go on, a
// song falls back to Last.fm's search.
function lastfmLink(kind, artist, title) {
  const part = (text) => encodeURIComponent(text).replace(/%20/g, "+");
  if (kind === "a") return "https://www.last.fm/music/" + part(title);
  if (artist) return "https://www.last.fm/music/" + part(artist.split(/,| & /)[0].trim()) + "/_/" + part(title);
  return "https://www.last.fm/search?q=" + part(title);
}

// The buttons of a names-only page: open it in chanceify, or look it up.
function findButtons(mode, artist, title) {
  const part = (text) => encodeURIComponent(text);
  const query = mode === "artist" ? title : (artist ? artist + " " : "") + title;
  const open = mode === "artist"
    ? `chanceify://artist?artist=${part(title)}`
    : `chanceify://play?artist=${part(artist)}&track=${part(title)}`;
  return `<div class="row stack"><a class="btn" href="${esc(open)}">Open in chanceify</a>
<a class="btn sp" href="https://open.spotify.com/search/${part(query)}" target="_blank" rel="noopener">Search on Spotify</a>
<a class="btn lf" href="${esc(lastfmLink(mode === "artist" ? "a" : "t", artist, title))}" target="_blank" rel="noopener">Open on Last.fm</a>
<a class="btn yt" href="https://www.youtube.com/results?search_query=${part(query)}" target="_blank" rel="noopener">Search on YouTube</a>
<a class="btn sc" href="https://soundcloud.com/search?q=${part(query)}" target="_blank" rel="noopener">Search on SoundCloud</a></div>`;
}

function page({ title, artist, id, image, kind = "t", find = "" }) {
  const spotify = id ? `https://open.spotify.com/${KIND[kind]}/${id}` : "https://github.com/enterchance/chanceify";
  const line = artist ? `${artist}` : "Listening on chanceify™";
  const desc = artist ? `${artist}. Listening on chanceify™` : "Listening on chanceify™";
  return `<!doctype html>
<html lang="en"><head><meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>${esc(title)} - chanceify™</title>
<meta name="theme-color" content="#8b5cf6">
<meta property="og:type" content="music.song">
<meta property="og:site_name" content="chanceify™">
<meta property="og:title" content="${esc(title)}">
<meta property="og:description" content="${esc(desc)}">
${image ? `<meta property="og:image" content="${esc(image)}">` : ""}
<meta name="twitter:card" content="summary_large_image">
${image ? `<meta name="twitter:image" content="${esc(image)}">
<meta property="og:image:width" content="640">
<meta property="og:image:height" content="640">` : ""}
<style>
:root{color-scheme:dark}
*{box-sizing:border-box}
body{margin:0;min-height:100vh;display:grid;place-items:center;padding:24px;font-family:system-ui,"Segoe UI",sans-serif;color:#f3f0ff;
background:radial-gradient(900px 600px at 20% 10%,#4c1d95 0,transparent 60%),radial-gradient(800px 600px at 90% 90%,#312e81 0,transparent 60%),#0f0b1d}
.card{width:min(420px,100%);text-align:center}
.cover{width:100%;aspect-ratio:1;border-radius:22px;background:#241a45 center/cover;box-shadow:0 30px 80px #0009,0 0 0 1px #ffffff1a}
h1{font-size:26px;margin:22px 0 4px;line-height:1.2}
p{margin:0;color:#c4b5fd;font-size:16px}
.btn{display:block;text-align:center;padding:13px 28px;border-radius:999px;background:linear-gradient(90deg,#3b82f6,#8b5cf6);color:#fff;font-weight:600;text-decoration:none}
.btn:hover{filter:brightness(1.12)}
.row{margin-top:14px;display:flex;gap:10px;justify-content:center;flex-wrap:wrap}
.stack{margin-top:24px;flex-direction:column;align-items:stretch}
.btn.yt{background:#e62117;color:#fff;font-weight:600}
.btn.sc{background:#ff5500;color:#fff;font-weight:600}
.btn.sp{background:#1db954;color:#fff;font-weight:600}
.btn.lf{background:#d51007;color:#fff;font-weight:600}
.btn.alt{background:#ffffff14;border:1px solid #a78bfa55;color:#ede9fe;font-weight:500}
.btn.alt:hover{background:#a78bfa2a}
.play{margin-top:18px;border:0;border-radius:14px;color-scheme:normal}
.bear{height:1.5em;width:auto;vertical-align:middle;margin-left:6px}
#swirl{position:fixed;inset:0;width:100%;height:100%;z-index:-1}
.card{position:relative}
.foot{margin-top:28px;font-size:13px;color:#a78bfa99}
.foot a{color:inherit}
</style></head><body>
<canvas id="swirl"></canvas>
<main class="card">
<div class="cover"${image ? ` style="background-image:url('${esc(image)}')"` : ""}></div>
<h1>${esc(title)}</h1>
<p>${esc(line)}</p>
${find ? findButtons(find, artist, title) : ""}
${id ? `<div class="row stack">${kind !== "u" ? `<a class="btn" href="chanceify://${KIND[kind]}/${esc(id)}">Open in chanceify</a>` : ""}
${kind === "t" || kind === "a" ? `<a class="btn yt" href="https://www.youtube.com/results?search_query=${encodeURIComponent((artist ? artist + " " : "") + title)}" target="_blank" rel="noopener">Search on YouTube</a>
<a class="btn sc" href="https://soundcloud.com/search?q=${encodeURIComponent((artist ? artist + " " : "") + title)}" target="_blank" rel="noopener">Search on SoundCloud</a>` : ""}
<a class="btn sp" href="${esc(spotify)}">Open in Spotify</a>
${kind === "t" || kind === "a" ? `<a class="btn lf" href="${esc(lastfmLink(kind, artist, title))}" target="_blank" rel="noopener">Open on Last.fm</a>` : ""}</div>
${kind === "u" ? "" : `<iframe class="play" title="Play a preview" src="https://open.spotify.com/embed/${KIND[kind]}/${esc(id)}?theme=0" width="100%" height="152" frameborder="0" allow="autoplay; clipboard-write; encrypted-media; fullscreen; picture-in-picture" loading="lazy"></iframe>`}` : ""}
<div class="foot">Built with love by <a href="https://enterchance.github.io/">chance</a><img class="bear" id="bear" alt=""></div>
</main>
<script>
// The cover, bent into the same liquid swirl chanceify draws, drifting slowly.
(function(){
  var icons=${JSON.stringify(ICONS)},bear=document.getElementById("bear");
  if(bear)bear.src=icons[Math.floor(Math.random()*icons.length)];
  var cv=document.getElementById("swirl");
  var V=${JSON.stringify(VERSION)},st=document.getElementById("stamp");
  function say(m){}
  say("starting");
  var gl=cv.getContext("webgl",{antialias:false});
  var urls=${JSON.stringify(id ? ["/c/" + kind + "/" + id, image || ""].filter(Boolean) : image ? [image] : [])};
  if(!gl){say("this browser has no WebGL (gradient only)");return}
  var still=matchMedia("(prefers-reduced-motion: reduce)").matches;
  function sh(type,src){var o=gl.createShader(type);gl.shaderSource(o,src);gl.compileShader(o);return o}
  var vs="attribute vec2 p;void main(){gl_Position=vec4(p,0.,1.);}";
  var fs="precision mediump float;uniform sampler2D tex;uniform float t;uniform vec2 res;"+
  "vec3 mir(vec2 p){return texture2D(tex,0.5-0.5*cos(6.2831853*p)).rgb;}"+
  "void main(){vec2 uv=gl_FragCoord.xy/res;uv.y=1.-uv.y;uv.x*=res.x/res.y*0.62;"+
  "float tau=6.2831853;float rise=0.8;"+
  "float w1=sin(tau*(-2.*uv.x-uv.y)+0.7+t*0.30);"+
  "float w2=sin(tau*(uv.x-uv.y)+2.1+t*0.21);"+
  "float a=atan(-0.316,-0.949);vec2 off=vec2(sin(a),-cos(a));"+
  "vec2 p=uv+w1*off*0.55*rise+vec2(w2*0.12*rise,-w2*0.09*rise);"+
  "vec3 c=vec3(0.);float tw=0.;"+
  "for(int i=-2;i<=2;i++)for(int j=-2;j<=2;j++){float w=exp(-float(i*i+j*j)/3.);c+=mir(p+vec2(float(i),float(j))*0.006)*w;tw+=w;}"+
  "c/=tw;float l=dot(c,vec3(.299,.587,.114));c=l+(c-l)*1.45;c=(c-0.5)*1.2+0.5;"+
  "float v=smoothstep(1.1,0.2,length(gl_FragCoord.xy/res-0.5)*1.5);gl_FragColor=vec4(clamp(c*(0.30+0.18*v),0.,1.),1.);}";
  var pr=gl.createProgram();gl.attachShader(pr,sh(gl.VERTEX_SHADER,vs));gl.attachShader(pr,sh(gl.FRAGMENT_SHADER,fs));gl.linkProgram(pr);
  if(!gl.getProgramParameter(pr,gl.LINK_STATUS)){say("shader failed: "+gl.getProgramInfoLog(pr));return}
  gl.useProgram(pr);
  var buf=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,buf);
  gl.bufferData(gl.ARRAY_BUFFER,new Float32Array([-1,-1,1,-1,-1,1,1,1]),gl.STATIC_DRAW);
  var loc=gl.getAttribLocation(pr,"p");gl.enableVertexAttribArray(loc);gl.vertexAttribPointer(loc,2,gl.FLOAT,false,0,0);
  var uT=gl.getUniformLocation(pr,"t"),uR=gl.getUniformLocation(pr,"res");
  function size(){cv.width=Math.max(2,innerWidth>>1);cv.height=Math.max(2,innerHeight>>1);gl.viewport(0,0,cv.width,cv.height)}
  size();addEventListener("resize",size);
  function start(src,how){say(how);
    var tx=gl.createTexture();gl.bindTexture(gl.TEXTURE_2D,tx);
    gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,src);
    gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MAG_FILTER,gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE);
    var t0=performance.now();
    function frame(){
      gl.uniform1f(uT,still?3:(performance.now()-t0)/1000);gl.uniform2f(uR,cv.width,cv.height);
      gl.drawArrays(gl.TRIANGLE_STRIP,0,4);
      if(!still)requestAnimationFrame(frame);
    }
    frame();
  }
  // No cover to read (or it would not load): a purple and blue picture, so
  // there is always a swirl.
  function fallback(){
    var c=document.createElement("canvas");c.width=c.height=128;var x=c.getContext("2d");
    var g2=x.createLinearGradient(0,0,128,128);
    g2.addColorStop(0,"#6d28d9");g2.addColorStop(0.5,"#2563eb");g2.addColorStop(1,"#db2777");
    x.fillStyle=g2;x.fillRect(0,0,128,128);
    x.fillStyle="rgba(255,255,255,.18)";x.beginPath();x.arc(40,50,26,0,7);x.fill();
    x.fillStyle="rgba(0,0,0,.25)";x.beginPath();x.arc(92,86,30,0,7);x.fill();
    start(c,"on, built-in colours (cover could not load)");
  }
  function load(i){
    if(i>=urls.length){fallback();return}
    var im=new Image();im.crossOrigin="anonymous";
    im.onload=function(){try{start(im,i==0?"on, cover via this worker":"on, cover direct")}catch(e){load(i+1)}};
    im.onerror=function(){load(i+1)};
    im.src=urls[i];
  }
  load(0);
})();
</script>
</body></html>`;
}

// Spotify's 300 px cover address, rewritten to the 640 px one.
function big(thumb) {
  return typeof thumb === "string" ? thumb.replace("ab67616d00001e02", "ab67616d0000b273") : thumb;
}
