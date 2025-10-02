#!/bin/sh
TS=$(date +%s)
BACKUP="/etc/config/dhcp.backup.$TS"
[ -f /etc/config/dhcp ] && cp -a /etc/config/dhcp "$BACKUP"
opkg update
opkg install dnsmasq-full || true
for f in /etc/config/dhcp*.opkg*; do
  [ -e "$f" ] || continue
  [ -f /etc/config/dhcp ] || cp -a "$f" /etc/config/dhcp
done
# 确保 confdir 启用
uci -q get dhcp.@dnsmasq[0].confdir >/dev/null || uci set dhcp.@dnsmasq[0].confdir='/etc/dnsmasq.d'
uci commit dhcp
/etc/init.d/dnsmasq restart || true
echo "OK: dnsmasq-full upgrade finished. Backup: $BACKUP"
