#!/bin/sh
TS=$(date +%s)
BACKUP="/etc/config/dhcp.backup.$TS"
[ -f /etc/config/dhcp ] && cp -a /etc/config/dhcp "$BACKUP"
echo "Backup saved: $BACKUP"

if command -v apk >/dev/null 2>&1; then
  echo "Using apk package manager..."
  apk update && apk add dnsmasq-full || true
elif command -v opkg >/dev/null 2>&1; then
  echo "Using opkg package manager..."
  opkg update && opkg install dnsmasq-full || true
  for f in /etc/config/dhcp*.opkg*; do
    [ -e "$f" ] || continue
    [ -f /etc/config/dhcp ] || cp -a "$f" /etc/config/dhcp
  done
else
  echo "ERROR: no supported package manager found (apk/opkg)"
  exit 1
fi

uci -q get dhcp.@dnsmasq[0].confdir >/dev/null || \
  uci set dhcp.@dnsmasq[0].confdir='/etc/dnsmasq.d'
uci commit dhcp
/etc/init.d/dnsmasq restart || true
echo "OK: dnsmasq-full upgrade finished. Backup: $BACKUP"
