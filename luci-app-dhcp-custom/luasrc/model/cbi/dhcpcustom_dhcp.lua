local m = Map("dhcp_custom", translate("DHCP Segments"),
    translate("Define DHCP segments by device type and matching rules."))

local s = m:section(TypedSection, "segment", translate("Segments"))
s.addremove = true
s.anonymous = false
s.template = "cbi/tblsection"

local enabled = s:option(Flag, "enabled", translate("Enable"))
enabled.default = 0

local stype = s:option(ListValue, "stype", translate("Segment Type"))
stype:value("apple", translate("Apple"))
stype:value("android", translate("Android"))
stype:value("iot", translate("IoT"))
stype:value("camera", translate("Camera"))
stype:value("custom", translate("Custom"))

local matchtype = s:option(ListValue, "match_type", translate("Match by"))
matchtype:value("hostname", translate("Hostname (regex)"))
matchtype:value("vendorclass", translate("Vendor Class (Option 60)"))
matchtype:value("clientid", translate("Client ID (Option 61)"))
matchtype:value("macoui", translate("MAC OUI (prefix)"))
matchtype:value("custom", translate("Custom"))

local matchval = s:option(Value, "match_value", translate("Match Value"))
matchval.placeholder = "e.g. iphone|ipad|macbook"

local startip = s:option(Value, "ip_start", translate("Start IP"))
startip.datatype = "ip4addr"

local endip = s:option(Value, "ip_end", translate("End IP"))
endip.datatype = "ip4addr"

local ss = m:section(SimpleSection)
ss.template = "dhcpcustom/button_section"

return m
