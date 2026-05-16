'use strict';
'require view';
'require form';
'require fs';
'require ui';

var SEGMENT_TYPES = [
	[ 'apple',   _('Apple') ],
	[ 'android', _('Android') ],
	[ 'iot',     _('IoT') ],
	[ 'camera',  _('Camera') ],
	[ 'custom',  _('Custom') ]
];

var MATCH_TYPES = [
	[ 'hostname',    _('Hostname (regex)') ],
	[ 'vendorclass', _('Vendor Class (Option 60)') ],
	[ 'clientid',    _('Client ID (Option 61)') ],
	[ 'macoui',      _('MAC OUI (prefix)') ],
	[ 'custom',      _('Custom') ]
];

function runScript(path, btn, outputEl) {
	btn.disabled = true;
	btn.textContent = _('Running...');
	outputEl.style.display = 'block';
	outputEl.textContent = '';

	fs.exec(path, []).then(function(res) {
		outputEl.textContent = (res.stdout || '') + (res.stderr ? '\n[stderr]\n' + res.stderr : '');
		btn.disabled = false;
		btn.textContent = btn._origText;
	}).catch(function(err) {
		outputEl.textContent = String(err);
		btn.disabled = false;
		btn.textContent = btn._origText;
	});
}

return view.extend({
	load: function() {
		return Promise.resolve();
	},

	render: function() {
		var m, s, o;

		m = new form.Map('dhcp_custom',
			_('DHCP Segments'),
			_('Define DHCP segments by device type and matching rules.'));

		s = m.section(form.TableSection, 'segment', _('Segments'));
		s.addremove = true;
		s.anonymous = false;
		s.sortable  = true;

		o = s.option(form.Flag, 'enabled', _('Enable'));
		o.default = '0';

		o = s.option(form.ListValue, 'stype', _('Segment Type'));
		SEGMENT_TYPES.forEach(function(t) { o.value(t[0], t[1]); });

		o = s.option(form.ListValue, 'match_type', _('Match by'));
		MATCH_TYPES.forEach(function(t) { o.value(t[0], t[1]); });

		o = s.option(form.Value, 'match_value', _('Match Value'));
		o.placeholder = 'e.g. iphone|ipad|macbook';
		o.rmempty = false;

		o = s.option(form.Value, 'ip_start', _('Start IP'));
		o.datatype = 'ip4addr';
		o.rmempty = false;

		o = s.option(form.Value, 'ip_end', _('End IP'));
		o.datatype = 'ip4addr';
		o.rmempty = false;

		return m.render().then(function(mapEl) {
			var outputEl = E('pre', {
				'class': 'dc-output',
				'style': 'display:none; margin-top:10px; padding:10px; background:var(--background-color-low,#f8f9fa); border:1px solid var(--border-color-low,#dee2e6); border-radius:6px; font-size:0.85em; white-space:pre-wrap; word-break:break-all; max-height:260px; overflow-y:auto;'
			});

			var btnGen = E('button', {
				'class': 'btn cbi-button cbi-button-apply',
				'style': 'margin-right:8px;'
			}, _('Generate DHCP Conf'));
			btnGen._origText = _('Generate DHCP Conf');

			var btnUpg = E('button', {
				'class': 'btn cbi-button',
				'style': 'margin-right:8px;'
			}, _('Upgrade dnsmasq-full (safe)'));
			btnUpg._origText = _('Upgrade dnsmasq-full (safe)');

			btnGen.addEventListener('click', function() {
				runScript('/usr/lib/dhcp-custom/custom-dhcp-gen.sh', btnGen, outputEl);
			});
			btnUpg.addEventListener('click', function() {
				runScript('/usr/lib/dhcp-custom/dhcp-custom-upgrade.sh', btnUpg, outputEl);
			});

			var actBar = E('div', { 'class': 'cbi-section', 'style': 'margin-top:16px;' }, [
				E('h3', {}, _('Actions')),
				E('div', { 'style': 'display:flex; flex-wrap:wrap; gap:8px; align-items:center;' }, [
					btnGen, btnUpg
				]),
				outputEl
			]);

			return E('div', {}, [ mapEl, actBar ]);
		});
	},

	handleSaveApply: function(ev) {
		return this.handleSave(ev).then(function() {
			return fs.exec('/usr/lib/dhcp-custom/custom-dhcp-gen.sh', []);
		}).then(function() {
			ui.addNotification(null, E('p', _('DHCP config regenerated.')), 'info');
		}).catch(function(err) {
			ui.addNotification(null, E('p', String(err)), 'error');
		});
	}
});
