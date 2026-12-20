/*
 * Surge / Loon 通用响应脚本（飞猪浙BA）
 * 适配：Surge http-response script、Loon response script。
 * 与 StormSniffer 版本相比增加了 $request.url 保护、接口白名单和按字段作用域改写。
 */
(function () {
  var DROP_SUBSCRIBE = true;

  var TARGET_RE = /^https:\/\/acs\.m\.taobao\.com(?::443)?\/gw\/(?:mtop\.fliggy\.traveldetail\.taobao\.dynamic\.banner|fliggy\.combined\.ip\.detail|mtop\.fliggy\.traveldetail\.ultron\.detail\.firstscreen\.get|mtop\.fliggy\.traveldetail\.vacation\.sku\.get|fliggy\.concert\.detail\.sku\.layer|fliggy\.concert\.ip\.button)\/1\.0(?:\?.*)?$/;

  function profileFromUrl(url) {
    if (url.indexOf('/gw/mtop.fliggy.traveldetail.taobao.dynamic.banner/1.0') !== -1) {
      return 'banner';
    }
    if (url.indexOf('/gw/fliggy.combined.ip.detail/1.0') !== -1 ||
        url.indexOf('/gw/fliggy.concert.ip.button/1.0') !== -1) {
      return 'buyButton';
    }
    if (url.indexOf('/gw/mtop.fliggy.traveldetail.ultron.detail.firstscreen.get/1.0') !== -1) {
      return 'firstscreen';
    }
    if (url.indexOf('/gw/mtop.fliggy.traveldetail.vacation.sku.get/1.0') !== -1) {
      return 'sku';
    }
    if (url.indexOf('/gw/fliggy.concert.detail.sku.layer/1.0') !== -1) {
      return 'layer';
    }
    return 'generic';
  }

  var requestUrl = ($request && typeof $request.url === 'string') ? $request.url : '';
  var requestMethod = ($request && typeof $request.method === 'string') ? $request.method.toUpperCase() : '';

  if (!requestUrl || !TARGET_RE.test(requestUrl) || requestMethod !== 'GET') {
    $done({});
    return;
  }
  if ($response && typeof $response.status === 'number' && $response.status !== 200) {
    $done({});
    return;
  }

  var raw = ($response && typeof $response.body === 'string') ? $response.body : null;
  if (!raw) {
    $done({});
    return;
  }

  var body;
  try {
    body = JSON.parse(raw);
  } catch (e) {
    $done({});
    return;
  }
  if (!body || typeof body !== 'object') {
    $done({});
    return;
  }

  var profile = profileFromUrl(requestUrl);
  if (profile === 'generic') {
    $done({});
    return;
  }

  function isObject(v) {
    return v !== null && typeof v === 'object' && !Array.isArray(v);
  }

  function hasOwn(obj, key) {
    return Object.prototype.hasOwnProperty.call(obj, key);
  }

  function buttonText() {
    return (profile === 'banner' || profile === 'firstscreen') ? '立即购票' : '立即购买';
  }

  function hasButtonState(obj) {
    return isObject(obj.buyButton) || hasOwn(obj, 'buyButtonSupport');
  }

  function fixQuantity(obj) {
    if (!hasOwn(obj, 'quantity')) {
      return;
    }
    if (obj.quantity === 0) {
      obj.quantity = 1;
    } else if (obj.quantity === '0') {
      obj.quantity = '1';
    }
  }

  function clearSoldOutBadge(obj) {
    if (typeof obj.badge === 'string' && /售罄|已售罄|售完/.test(obj.badge)) {
      obj.badge = '';
    }
  }

  function replaceReservationCopy(text) {
    var out = text;
    if (out.indexOf('提交抢票预约') !== -1) {
      out = out.split('提交抢票预约').join('立即购买');
    }
    if (out.indexOf('更新抢票预约') !== -1) {
      out = out.split('更新抢票预约').join('立即购买');
    }
    if (out.indexOf('已预约') !== -1) {
      out = out.split('已预约').join('立即购买');
    }
    if (out.indexOf('开抢后会自动为您勾选') !== -1) {
      out = out.split('开抢后会自动为您勾选').join('');
    }
    return out;
  }

  function applyObject(obj) {
    if (profile === 'banner') {
      if (hasOwn(obj, 'buyButtonDesc') && typeof obj.buyButtonDesc === 'string') {
        obj.buyButtonDesc = buttonText();
      }
      if (hasOwn(obj, 'buyButtonSupport') && obj.buyButtonSupport === false) {
        obj.buyButtonSupport = true;
      }
      return;
    }

    if (profile === 'buyButton') {
      if (isObject(obj.buyButton)) {
        obj.buyButton.canClick = true;
        obj.buyButton.firstLineText = buttonText();
      }
      if (hasOwn(obj, 'canClick') &&
          obj.canClick === false &&
          hasButtonState(obj)) {
        obj.canClick = true;
      }
      if (hasOwn(obj, 'buyButtonSupport') && obj.buyButtonSupport === false) {
        obj.buyButtonSupport = true;
      }
      if (hasOwn(obj, 'buyButtonDesc') && typeof obj.buyButtonDesc === 'string') {
        obj.buyButtonDesc = buttonText();
      }
      if (typeof obj.status === 'number' && hasButtonState(obj)) {
        obj.status = 2;
      }
      if (hasOwn(obj, 'siteStatus') &&
          typeof obj.siteStatus === 'string' &&
          hasButtonState(obj)) {
        obj.siteStatus = '热卖';
      }
      return;
    }

    if (profile === 'firstscreen') {
      var hasFirstscreenMarker =
        hasOwn(obj, 'buyButtonSupport') ||
        hasOwn(obj, 'buyButtonDesc') ||
        hasOwn(obj, 'subscribeVO') ||
        hasOwn(obj, 'skuStatusDesc') ||
        hasOwn(obj, 'disable') ||
        hasOwn(obj, 'registered') ||
        hasOwn(obj, 'subscribed');

      if (!hasFirstscreenMarker) {
        return;
      }

      if (isObject(obj.buyButton)) {
        obj.buyButton.canClick = true;
        obj.buyButton.firstLineText = buttonText();
      }
      if (hasOwn(obj, 'canClick') &&
          obj.canClick === false &&
          hasButtonState(obj)) {
        obj.canClick = true;
      }
      if (hasOwn(obj, 'buyButtonSupport') && obj.buyButtonSupport === false) {
        obj.buyButtonSupport = true;
      }
      if (hasOwn(obj, 'buyButtonDesc') && typeof obj.buyButtonDesc === 'string') {
        obj.buyButtonDesc = buttonText();
      }
      fixQuantity(obj);
      clearSoldOutBadge(obj);

      if (hasOwn(obj, 'itemSoldOut') && obj.itemSoldOut === true) {
        obj.itemSoldOut = false;
      }
      if (hasOwn(obj, 'disable') && obj.disable === true) {
        obj.disable = false;
      }
      if (hasOwn(obj, 'registered') && obj.registered === true) {
        obj.registered = false;
      }
      if (hasOwn(obj, 'subscribed') && obj.subscribed === true) {
        obj.subscribed = false;
      }
      if (DROP_SUBSCRIBE &&
          hasOwn(obj, 'subscribeVO') &&
          (hasOwn(obj, 'buyButtonSupport') ||
           hasOwn(obj, 'quantity') ||
           hasOwn(obj, 'itemSoldOut'))) {
        delete obj.subscribeVO;
      }
      return;
    }

    if (profile === 'sku') {
      var hasSkuMarker =
        hasOwn(obj, 'countDownStatus') ||
        hasOwn(obj, 'buyButtonSupport') ||
        hasOwn(obj, 'selected') ||
        hasOwn(obj, 'skuId') ||
        hasOwn(obj, 'skuName') ||
        hasOwn(obj, 'itemSoldOut') ||
        (hasOwn(obj, 'quantity') && hasOwn(obj, 'badge'));

      if (!hasSkuMarker) {
        return;
      }

      if (hasOwn(obj, 'countDownStatus') && obj.countDownStatus === 1) {
        obj.countDownStatus = 2;
      }
      if (hasOwn(obj, 'buyButtonSupport') && obj.buyButtonSupport === false) {
        obj.buyButtonSupport = true;
      }
      if (hasOwn(obj, 'itemSoldOut') && obj.itemSoldOut === true) {
        obj.itemSoldOut = false;
      }
      fixQuantity(obj);
      clearSoldOutBadge(obj);
      return;
    }

    if (profile === 'layer') {
      var hasLayerMarker =
        hasOwn(obj, 'status') ||
        hasOwn(obj, 'buyButtonSupport') ||
        hasOwn(obj, 'buyButtonDesc') ||
        hasOwn(obj, 'secondLineText') ||
        hasOwn(obj, 'skuId') ||
        hasOwn(obj, 'selected') ||
        hasOwn(obj, 'itemSoldOut') ||
        (hasOwn(obj, 'quantity') && hasOwn(obj, 'badge'));

      if (!hasLayerMarker) {
        return;
      }

      if (isObject(obj.buyButton)) {
        obj.buyButton.canClick = true;
        obj.buyButton.firstLineText = buttonText();
      }
      if (obj.status === 'BOOK') {
        obj.status = 'BUY';
      }
      if (hasOwn(obj, 'buyButtonSupport') && obj.buyButtonSupport === false) {
        obj.buyButtonSupport = true;
      }
      if (hasOwn(obj, 'buyButtonDesc') && typeof obj.buyButtonDesc === 'string') {
        obj.buyButtonDesc = buttonText();
      }
      if (hasOwn(obj, 'itemSoldOut') && obj.itemSoldOut === true) {
        obj.itemSoldOut = false;
      }
      fixQuantity(obj);
      clearSoldOutBadge(obj);

      var keys = Object.keys(obj);
      for (var i = 0; i < keys.length; i++) {
        var k = keys[i];
        if (typeof obj[k] !== 'string') {
          continue;
        }
        if (k === 'secondLineText' && obj[k].indexOf('开抢后会自动为您勾选') !== -1) {
          obj[k] = '';
          continue;
        }
        if (/^(?:buyButtonDesc|firstLineText|secondLineText|.*(?:Text|Desc|Title|Label|Button).*)$/i.test(k)) {
          var next = replaceReservationCopy(obj[k]);
          if (next !== obj[k]) {
            obj[k] = next;
          }
        }
      }
    }
  }

  function walk(node) {
    if (!node || typeof node !== 'object') {
      return;
    }
    if (Array.isArray(node)) {
      for (var i = 0; i < node.length; i++) {
        if (node[i] && typeof node[i] === 'object') {
          walk(node[i]);
        }
      }
      return;
    }

    applyObject(node);

    var keys = Object.keys(node);
    for (var j = 0; j < keys.length; j++) {
      var child = node[keys[j]];
      if (child && typeof child === 'object') {
        walk(child);
      }
    }
  }

  try {
    walk(body);
    $done({ body: JSON.stringify(body) });
  } catch (e) {
    $done({});
  }
})();
