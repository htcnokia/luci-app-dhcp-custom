module("luci.controller.dhcpcustom", package.seeall)

function index()
    entry({"admin", "services", "dhcpcustom"}, cbi("dhcpcustom_dhcp"), _("DHCP Segments"), 60).dependent = true
    entry({"admin", "services", "dhcpcustom", "generate"}, call("action_generate")).leaf = true
    entry({"admin", "services", "dhcpcustom", "upgrade"}, call("action_upgrade")).leaf = true
end

local sys = require "luci.sys"
local http = require "luci.http"

function action_generate()
    http.prepare_content("text/plain; charset=utf-8")
    local out = sys.exec("/usr/lib/dhcp-custom/custom-dhcp-gen.sh 2>&1")
    http.write(out or "No output")
end

function action_upgrade()
    http.prepare_content("text/plain; charset=utf-8")
    local out = sys.exec("/usr/lib/dhcp-custom/dhcp-custom-upgrade.sh 2>&1")
    http.write(out or "No output")
end
