// 端识别与跳转：以设备 UA 为主判移动端，屏幕短边兜底；桌面浏览器不再因窗口宽度被拉到手机版
(function () {
	var WAP_MAX = 740;            // 手机/平板分界（屏幕短边，CSS 像素）
	var WAP_DIR = '/mobile';
	var MOBILE_UA = /Android|iPhone|iPod|iPad|Windows Phone|SymbianOS|BlackBerry|HarmonyOS|Mobile Safari|Mobile\//i;

	function isMobilePath(pathname) {
		return /^\/mobile(?=\/|$)/.test(pathname);
	}

	// 屏幕短边：不受页面 viewport 影响，真机（含未设 viewport 的电脑版页）也能取到真实值
	function shortSide() {
		var s = window.screen || {};
		var w = s.width || 0, h = s.height || 0;
		if (w > 0 && h > 0) return Math.min(w, h);
		return Math.min(window.innerWidth || 0, window.innerHeight || 0);
	}

	function isMobileDevice() {
		var ua = navigator.userAgent || '';
		var w = shortSide();

		// iPad 与 Android 平板：屏幕够大就走电脑版（iPadOS 13+ 的 UA 本身就是桌面 UA，天然走电脑版）
		if (/iPad/i.test(ua)) return w > 0 && w < WAP_MAX;
		if (/Android/i.test(ua) && !/Mobile/i.test(ua)) return w > 0 && w < WAP_MAX;

		if (MOBILE_UA.test(ua)) return true;
		// 明确的桌面系统一律走电脑版，不受窗口宽度影响
		if (/Windows NT|Macintosh|CrOS|X11|Ubuntu|Fedora|Linux x86_64/i.test(ua)) return false;
		// UA 兜不住时按屏幕尺寸判定
		return w > 0 && w < WAP_MAX;
	}

	function targetOf(pathname, search, hash) {
		var isWap = isMobileDevice();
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

	// 仅当目标页明确 404 时才放弃跳转；HEAD 不支持、超时或服务器异常时一律照跳
	function goIfExists(target) {
		var key = 'pm_missing:' + target;
		try {
			if (sessionStorage.getItem(key)) return;
		} catch (e) { }

		if (typeof fetch !== 'function') {
			window.location.replace(target);
			return;
		}
		// 700ms 内没拿到响应就直接跳，避免真机在慢网/不支持 HEAD 的服务器上停在电脑版
		var ctrl = typeof AbortController === 'function' ? new AbortController() : null;
		var timer = ctrl ? setTimeout(function () { ctrl.abort(); }, 700) : null;

		fetch(target, { method: 'HEAD', cache: 'no-store', signal: ctrl ? ctrl.signal : undefined })
			.then(function (res) {
				if (timer) clearTimeout(timer);
				if (res && res.status === 404) {
					try { sessionStorage.setItem(key, '1'); } catch (e) { }
				} else {
					window.location.replace(target);
				}
			})
			.catch(function () {
				if (timer) clearTimeout(timer);
				window.location.replace(target);
			});
	}

	function checkMode() {
		var path = window.location.pathname;
		var search = window.location.search || '';
		var hash = window.location.hash || '';
		var target = targetOf(path, search, hash);
		if (target && target !== path + search + hash) {
			goIfExists(target);
		}
	}

	checkMode();
})();
