Add-Type -AssemblyName System.Drawing

$src = "C:\Users\Adity\.gemini\antigravity-ide\brain\40083789-7d31-4690-b543-c9502b569bbc\media__1787344286591.jpg"
$img = [System.Drawing.Image]::FromFile($src)

$baseDir = "c:\Users\Adity\OneDrive\Desktop\Freelance project\Coffee-Panda-Cafe-main\Coffee-Panda-Cafe-main"

$targets = @(
  "public\logo.png",
  "mobile-app\assets\logo.png",
  "mobile-app\android\app\src\main\res\mipmap-hdpi\ic_launcher.png",
  "mobile-app\android\app\src\main\res\mipmap-mdpi\ic_launcher.png",
  "mobile-app\android\app\src\main\res\mipmap-xhdpi\ic_launcher.png",
  "mobile-app\android\app\src\main\res\mipmap-xxhdpi\ic_launcher.png",
  "mobile-app\android\app\src\main\res\mipmap-xxxhdpi\ic_launcher.png"
)

foreach ($target in $targets) {
  $fullPath = Join-Path $baseDir $target
  $parent = [System.IO.Path]::GetDirectoryName($fullPath)
  if (-not (Test-Path $parent)) {
    New-Item -ItemType Directory -Path $parent -Force | Out-Null
  }
  if (Test-Path $fullPath) {
    Remove-Item $fullPath -Force
  }
  $img.Save($fullPath, [System.Drawing.Imaging.ImageFormat]::Png)
  Write-Host "Successfully generated valid PNG:" $fullPath
}

$img.Dispose()
