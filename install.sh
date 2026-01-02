#!/bin/bash
set -e

### ===== KONFIG =====
PLYMOUTH_THEME="spinner-custom"
PROJECT_DIR="$(cd "$(dirname "$0")" && pwd)"
SRC="$PROJECT_DIR/src"
REAL_USER="${SUDO_USER:-$USER}"
USER_HOME="$(getent passwd "$REAL_USER" | cut -d: -f6)"

REQUIRED_PACKAGES=(
  gnome-shell-extensions
  gnome-tweaks
  dconf-cli
  lightdm
  lightdm-gtk-greeter
  plymouth
  plymouth-themes
)

### ===== FUNKCJE =====
msg() { echo -e "\n==> $1"; }

need_root() {
  if [ "$EUID" -ne 0 ]; then
    echo "Uruchom: sudo ./install.sh"
    exit 1
  fi
}

safe_cp() {
  SRC_PATH="$1"
  DEST_PATH="$2"
  mkdir -p "$DEST_PATH"

  if [ -d "$SRC_PATH" ] && [ "$(ls -A "$SRC_PATH" 2>/dev/null)" ]; then
    cp -r "$SRC_PATH"/* "$DEST_PATH"/
  else
    echo " - pomijam $SRC_PATH"
  fi
}

### ===== START =====
need_root
msg "Ubuntu Nakładka – instalacja (pakiety + konfiguracja)"

### ===== PAKIETY =====
msg "Instalacja wymaganych pakietów"
apt update
apt install -y "${REQUIRED_PACKAGES[@]}"

### ===== GNOME EXTENSIONS =====
msg "GNOME extensions"
safe_cp "$SRC/gnome/extensions" \
  "$USER_HOME/.local/share/gnome-shell/extensions"
chown -R "$REAL_USER:$REAL_USER" "$USER_HOME/.local"

### ===== DCONF / TWEAKS =====
if [ -f "$SRC/gnome/dconf/dconf.conf" ]; then
  msg "Import ustawień GNOME / Tweaks"
  sudo -u "$REAL_USER" dconf load / < "$SRC/gnome/dconf/dconf.conf"
fi

### ===== THEMES / ICONS =====
msg "Motywy i ikony"
safe_cp "$SRC/themes/gtk" /usr/share/themes
safe_cp "$SRC/themes/icons" /usr/share/icons
safe_cp "$SRC/themes/cursors" /usr/share/icons

### ===== WALLPAPERS =====
msg "Tapety"
safe_cp "$SRC/wallpapers" /usr/share/backgrounds

### ===== LIGHTDM =====
msg "LightDM"
safe_cp "$SRC/lightdm" /etc/lightdm

### ===== PLYMOUTH =====
msg "Plymouth"
safe_cp "$SRC/plymouth/themes" /usr/share/plymouth/themes
plymouth-set-default-theme "$PLYMOUTH_THEME" -R || true

### ===== CACHE =====
msg "Odświeżanie cache"
glib-compile-schemas /usr/share/glib-2.0/schemas || true
update-icon-caches /usr/share/icons/* || true
update-initramfs -u || true

msg "INSTALACJA ZAKOŃCZONA"
echo "➡️ Zrestartuj system"
