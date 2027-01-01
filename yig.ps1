# Oyunu qovluqsuz variantda yigir: butun kod, kitabxana ve sriftler bir index.html icinde. Netice: ..\masin-futbolu-github
$r = $PSScriptRoot; $out = Join-Path (Split-Path $r) 'masin-futbolu-github'; $enc = New-Object Text.UTF8Encoding $false
function Read-Txt($p) { [IO.File]::ReadAllText((Join-Path $r $p)) }
function Set-Part([string]$t, [string]$a, [string]$b) { if (-not $t.Contains($a)) { throw "Tapilmadi: $a" }; $t.Replace($a, $b) }
[void](New-Item -ItemType Directory -Force $out)
$css = [regex]::Replace((Read-Txt 'style.css'), 'url\((lib/fonts/[^)]+)\)', { param($m) 'url(data:font/woff2;base64,' + [Convert]::ToBase64String([IO.File]::ReadAllBytes((Join-Path $r $m.Groups[1].Value))) + ')' })
$mods = [ordered]@{ 'three' = Read-Txt 'lib/three.module.min.js'; 'three/addons/utils/BufferGeometryUtils.js' = Read-Txt 'lib/addons/utils/BufferGeometryUtils.js' }
foreach ($f in Get-ChildItem (Join-Path $r 'js') -Filter *.js) { $mods["mf/$($f.Name)"] = [regex]::Replace([IO.File]::ReadAllText($f.FullName), "\b(from|import)\s*'\./([\w]+\.js)'", "`$1 'mf/`$2'") }
$tags = New-Object Text.StringBuilder; $all = @($mods.Values) + (Read-Txt 'lib/peerjs.min.js')
foreach ($c in $all) { if ($c -match '(?i)</?script|<!--') { throw 'Kodda HTML-i pozan metn var' } }
foreach ($k in $mods.Keys) { [void]$tags.Append("<script type=`"text/plain`" data-mod=`"$k`">").Append($mods[$k]).Append("</script>`n") }
$boot = @"
<script>
addEventListener('error', function (e) { var l = document.getElementById('load'); if (l && !l.classList.contains('off') && e.message) document.getElementById('lt').textContent = ({ ru: 'Ошибка: ', en: 'Error: ' }[document.documentElement.lang] || 'Xəta: ') + e.message; });
(function () { var m = {}; document.querySelectorAll('script[data-mod]').forEach(function (s) { m[s.dataset.mod] = URL.createObjectURL(new Blob([s.textContent], { type: 'text/javascript' })); s.remove(); });
var i = document.createElement('script'); i.type = 'importmap'; i.textContent = JSON.stringify({ imports: m }); document.head.append(i); var g = document.createElement('script'); g.type = 'module'; g.textContent = "import 'mf/main.js'"; document.body.append(g); })();
</script>
"@
$h = Read-Txt 'index.html'
$h = [regex]::Replace($h, '<script type="importmap">.*?</script>\r?\n?', '')
$h = Set-Part $h '<link rel="stylesheet" href="style.css">' "<style>`n$css</style>"
$h = Set-Part $h 'icons/icon-192.png' 'icon-192.png'
$h = Set-Part $h '<script src="lib/peerjs.min.js"></script>' ("<script>" + (Read-Txt 'lib/peerjs.min.js') + "</script>")
$h = Set-Part $h '<script type="module" src="js/main.js"></script>' ($tags.ToString() + $boot)
[IO.File]::WriteAllText("$out\index.html", $h, $enc)
[IO.File]::WriteAllText("$out\manifest.webmanifest", (Set-Part (Read-Txt 'manifest.webmanifest') 'icons/' ''), $enc)
$sw = [regex]::Replace((Read-Txt 'sw.js'), "(?m)^const FILES = .*$", "const FILES = ['./', 'index.html', 'manifest.webmanifest', 'icon-192.png', 'icon-512.png', 'maskable-512.png'];")
$sw = Set-Part $sw "masin-futbolu-v29'" "masin-futbolu-v29a'"


[IO.File]::WriteAllText("$out\sw.js", $sw, $enc)
Copy-Item (Join-Path $r 'icons\*.png') $out -Force
[IO.File]::WriteAllText("$out\lisenziyalar.txt", "three.js`r`n" + (Read-Txt 'lib/THREE-LICENSE.txt') + "`r`n`r`nPeerJS`r`n" + (Read-Txt 'lib/PEERJS-LICENSE.txt') + "`r`n`r`nBarlow Condensed, Sofia Sans Extra Condensed`r`n" + (Read-Txt 'lib/fonts/LICENSE.txt'), $enc)
Get-ChildItem $out | Select-Object Name, Length