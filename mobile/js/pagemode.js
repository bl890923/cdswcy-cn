// 端识别与跳转：宽度 < 740px 进手机版，>= 740px 回电脑版；尺寸取不到时按设备 UA 判定
(function () {
	var WAP_MAX = 740;            // 电脑/手机分界宽度
	var WAP_DIR = '/mobile';

	function isMobilePath(pathname) {
		return /^\/mobile(?=\/|$)/.test(pathname);
	}

	function screenWidth() {
		return window.innerWidth || document.documentElement.clientWidth || 0;
	}

	function isMobileUA() {
		var ua = navigator.userAgent || '';
		var agents = ['Android', 'iPhone', 'iPod', 'iPad', 'Windows Phone', 'SymbianOS', 'BlackBerry'];
		for (var i = 0; i < agents.length; i++) {
			if (ua.indexOf(agents[i]) > -1) return true;
		}
		return false;
	}

	// 尺寸优先：宽 <740 判为手机版，>=740 判为电脑版；宽度异常时用设备 UA 兜底
	function preferWap() {
		var w = screenWidth();
		if (w > 0) return w < WAP_MAX;
		return isMobileUA();
	}

	function targetOf(pathname, search, hash) {
		var isWap = preferWap();
		if (isWap && !isMobilePath(pathname)) {
			return WAP_DIR + pathname + search + hash;
		}
		if (!isWap && isMobilePath(pathname)) {
			var pc = pathname.replace(/^\/mobile(?=\/|$)/, '');
			if (pc === '') pc = '/';
			return pc + search + hash;
		}
		return '';
	}

	// 目标页不存在时不再反复跳转（例如尚未制作手机版的产品详情页）
	function goIfExists(target) {
		var key = 'pm_missing:' + target;
		try {
			if (sessionStorage.getItem(key)) return;
		} catch (e) { }

		if (typeof fetch !== 'function') {
			window.location.replace(target);
			return;
		}
		fetch(target, { method: 'HEAD', cache: 'no-store' })
			.then(function (res) {
				if (res && res.ok) {
					window.location.replace(target);
				} else {
					try { sessionStorage.setItem(key, '1'); } catch (e) { }
				}
			})
			.catch(function () {
				window.location.replace(target);
			});
	}

	function checkMode() {
		var path = window.location.pathname;
		var target = targetOf(path, window.location.search || '', window.location.hash || '');
		if (target && target !== path + (window.location.search || '') + (window.location.hash || '')) {
			goIfExists(target);
		}
	}

	checkMode();

	var timer = null;
	window.addEventListener('resize', function () {
		clearTimeout(timer);
		timer = setTimeout(checkMode, 250);
	});
})();
