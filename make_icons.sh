#!/bin/bash
SRC="src/assests/logoN.png"

echo "Generating Android Icons..."
mkdir -p android/app/src/main/res/mipmap-mdpi
sips -z 48 48 "$SRC" --out android/app/src/main/res/mipmap-mdpi/ic_launcher.png
sips -z 48 48 "$SRC" --out android/app/src/main/res/mipmap-mdpi/ic_launcher_round.png

mkdir -p android/app/src/main/res/mipmap-hdpi
sips -z 72 72 "$SRC" --out android/app/src/main/res/mipmap-hdpi/ic_launcher.png
sips -z 72 72 "$SRC" --out android/app/src/main/res/mipmap-hdpi/ic_launcher_round.png

mkdir -p android/app/src/main/res/mipmap-xhdpi
sips -z 96 96 "$SRC" --out android/app/src/main/res/mipmap-xhdpi/ic_launcher.png
sips -z 96 96 "$SRC" --out android/app/src/main/res/mipmap-xhdpi/ic_launcher_round.png

mkdir -p android/app/src/main/res/mipmap-xxhdpi
sips -z 144 144 "$SRC" --out android/app/src/main/res/mipmap-xxhdpi/ic_launcher.png
sips -z 144 144 "$SRC" --out android/app/src/main/res/mipmap-xxhdpi/ic_launcher_round.png

mkdir -p android/app/src/main/res/mipmap-xxxhdpi
sips -z 192 192 "$SRC" --out android/app/src/main/res/mipmap-xxxhdpi/ic_launcher.png
sips -z 192 192 "$SRC" --out android/app/src/main/res/mipmap-xxxhdpi/ic_launcher_round.png

echo "Generating iOS Icons..."
IOS_DIR="ios/nothfouth/Images.xcassets/AppIcon.appiconset"
mkdir -p "$IOS_DIR"

sips -z 20 20 "$SRC" --out "$IOS_DIR/20.png"
sips -z 40 40 "$SRC" --out "$IOS_DIR/40.png"
sips -z 60 60 "$SRC" --out "$IOS_DIR/60.png"
sips -z 29 29 "$SRC" --out "$IOS_DIR/29.png"
sips -z 58 58 "$SRC" --out "$IOS_DIR/58.png"
sips -z 87 87 "$SRC" --out "$IOS_DIR/87.png"
sips -z 80 80 "$SRC" --out "$IOS_DIR/80.png"
sips -z 120 120 "$SRC" --out "$IOS_DIR/120.png"
sips -z 180 180 "$SRC" --out "$IOS_DIR/180.png"
sips -z 76 76 "$SRC" --out "$IOS_DIR/76.png"
sips -z 152 152 "$SRC" --out "$IOS_DIR/152.png"
sips -z 167 167 "$SRC" --out "$IOS_DIR/167.png"
sips -z 1024 1024 "$SRC" --out "$IOS_DIR/1024.png"

cat << 'JSON' > "$IOS_DIR/Contents.json"
{
  "images" : [
    { "size" : "20x20", "idiom" : "ipad", "filename" : "20.png", "scale" : "1x" },
    { "size" : "20x20", "idiom" : "ipad", "filename" : "40.png", "scale" : "2x" },
    { "size" : "20x20", "idiom" : "iphone", "filename" : "40.png", "scale" : "2x" },
    { "size" : "20x20", "idiom" : "iphone", "filename" : "60.png", "scale" : "3x" },
    { "size" : "29x29", "idiom" : "iphone", "filename" : "29.png", "scale" : "1x" },
    { "size" : "29x29", "idiom" : "iphone", "filename" : "58.png", "scale" : "2x" },
    { "size" : "29x29", "idiom" : "ipad", "filename" : "29.png", "scale" : "1x" },
    { "size" : "29x29", "idiom" : "ipad", "filename" : "58.png", "scale" : "2x" },
    { "size" : "29x29", "idiom" : "iphone", "filename" : "87.png", "scale" : "3x" },
    { "size" : "40x40", "idiom" : "iphone", "filename" : "80.png", "scale" : "2x" },
    { "size" : "40x40", "idiom" : "ipad", "filename" : "40.png", "scale" : "1x" },
    { "size" : "40x40", "idiom" : "ipad", "filename" : "80.png", "scale" : "2x" },
    { "size" : "40x40", "idiom" : "iphone", "filename" : "120.png", "scale" : "3x" },
    { "size" : "60x60", "idiom" : "iphone", "filename" : "120.png", "scale" : "2x" },
    { "size" : "60x60", "idiom" : "iphone", "filename" : "180.png", "scale" : "3x" },
    { "size" : "76x76", "idiom" : "ipad", "filename" : "76.png", "scale" : "1x" },
    { "size" : "76x76", "idiom" : "ipad", "filename" : "152.png", "scale" : "2x" },
    { "size" : "83.5x83.5", "idiom" : "ipad", "filename" : "167.png", "scale" : "2x" },
    { "size" : "1024x1024", "idiom" : "ios-marketing", "filename" : "1024.png", "scale" : "1x" }
  ],
  "info" : { "version" : 1, "author" : "xcode" }
}
JSON
echo "Done!"
