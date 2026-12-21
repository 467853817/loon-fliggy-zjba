/*
 * ProxyPin 响应脚本（飞猪浙BA）
 *
 * 用法：在 ProxyPin 的脚本页导入配置，或手动新增脚本：
 *   URL 填 6 个接口的 path 正则；JS 粘贴本文件全部内容。
 * 脚本必须同时定义 onRequest 和 onResponse。
 */
var PIN_DROP_SUBSCRIBE = true;

var PIN_PROFILE_BY_PATH = {
  '/gw/mtop.fliggy.traveldetail.taobao.dynamic.banner/1.0': 'banner',
  '/gw/fliggy.combined.ip.detail/1.0': 'buyButton',
  '/gw/mtop.fliggy.traveldetail.ultron.detail.firstscreen.get/1.0': 'firstscreen',
  '/gw/mtop.fliggy.traveldetail.vacation.sku.get/1.0': 'sku',
  '/gw/fliggy.concert.detail.sku.layer/1.0': 'layer',
  '/gw/fliggy.concert.ip.button/1.0': 'buyButton'
};

function pinIsObject(v) {
  return v !== null && typeof v === 'object' && !Array.isArray(v);
}

function pinHasOwn(obj, key) {
  return Object.prototype.hasOwnProperty.call(obj, key);
}

function pinRequestParts(request) {
  var scheme = '';
  var host = '';
  var path = '';

  if (request && typeof request.url === 'string') {
    var match = request.url.match(/^([a-z]+):\/\/([^\/?#]+)(\/[^?#]*)?/i);
    if (match) {
      scheme = match[1].toLowerCase();
      host = match[2];
      path = match[3] || '';
    }
  }

  if (request && request.host) {
    host = String(request.host);
  }
  if (request && request.path) {
    path = String(request.path);
  }

  host = host.toLowerCase().replace(/:\d+$/, '');
  path = path.split('?')[0].split('#')[0];
  return { scheme: scheme, host: host, path: path };
}

function pinTransform(body, profile) {
  function buttonText() {
    return (profile === 'banner' || profile === 'firstscreen') ? '立即购票' : '立即购买';
  }

  function hasButtonState(obj) {
    return pinIsObject(obj.buyButton) || pinHasOwn(obj, 'buyButtonSupport');
  }

  function fixQuantity(obj) {
    if (!pinHasOwn(obj, 'quantity')) {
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
      if (pinHasOwn(obj, 'buyButtonDesc') && typeof obj.buyButtonDesc === 'string') {
        obj.buyButtonDesc = buttonText();
      }
      if (pinHasOwn(obj, 'buyButtonSupport') && obj.buyButtonSupport === false) {
        obj.buyButtonSupport = true;
      }
      return;
    }

    if (profile === 'buyButton') {
      if (pinIsObject(obj.buyButton)) {
        obj.buyButton.canClick = true;
        obj.buyButton.firstLineText = buttonText();
      }
      if (pinHasOwn(obj, 'canClick') &&
          obj.canClick === false &&
          hasButtonState(obj)) {
        obj.canClick = true;
      }
      if (pinHasOwn(obj, 'buyButtonSupport') && obj.buyButtonSupport === false) {
        obj.buyButtonSupport = true;
      }
      if (pinHasOwn(obj, 'buyButtonDesc') && typeof obj.buyButtonDesc === 'string') {
        obj.buyButtonDesc = buttonText();
      }
      if (typeof obj.status === 'number' && hasButtonState(obj)) {
        obj.status = 2;
      }
      if (pinHasOwn(obj, 'siteStatus') &&
          typeof obj.siteStatus === 'string' &&
          hasButtonState(obj)) {
        obj.siteStatus = '热卖';
      }
      return;
    }

    if (profile === 'firstscreen') {
      var hasFirstscreenMarker =
        pinHasOwn(obj, 'buyButtonSupport') ||
        pinHasOwn(obj, 'buyButtonDesc') ||
        pinHasOwn(obj, 'subscribeVO') ||
        pinHasOwn(obj, 'skuStatusDesc') ||
        pinHasOwn(obj, 'disable') ||
        pinHasOwn(obj, 'registered') ||
        pinHasOwn(obj, 'subscribed');

      if (!hasFirstscreenMarker) {
        return;
      }

      if (pinIsObject(obj.buyButton)) {
        obj.buyButton.canClick = true;
        obj.buyButton.firstLineText = buttonText();
      }
      if (pinHasOwn(obj, 'canClick') &&
          obj.canClick === false &&
          hasButtonState(obj)) {
        obj.canClick = true;
      }
      if (pinHasOwn(obj, 'buyButtonSupport') && obj.buyButtonSupport === false) {
        obj.buyButtonSupport = true;
      }
      if (pinHasOwn(obj, 'buyButtonDesc') && typeof obj.buyButtonDesc === 'string') {
        obj.buyButtonDesc = buttonText();
      }
      fixQuantity(obj);
      clearSoldOutBadge(obj);

      if (pinHasOwn(obj, 'itemSoldOut') && obj.itemSoldOut === true) {
        obj.itemSoldOut = false;
      }
      if (pinHasOwn(obj, 'disable') && obj.disable === true) {
        obj.disable = false;
      }
      if (pinHasOwn(obj, 'registered') && obj.registered === true) {
        obj.registered = false;
      }
      if (pinHasOwn(obj, 'subscribed') && obj.subscribed === true) {
        obj.subscribed = false;
      }
      if (PIN_DROP_SUBSCRIBE &&
          pinHasOwn(obj, 'subscribeVO') &&
          (pinHasOwn(obj, 'buyButtonSupport') ||
           pinHasOwn(obj, 'quantity') ||
           pinHasOwn(obj, 'itemSoldOut'))) {
        delete obj.subscribeVO;
      }
      return;
    }

    if (profile === 'sku') {
      var hasSkuMarker =
        pinHasOwn(obj, 'countDownStatus') ||
        pinHasOwn(obj, 'buyButtonSupport') ||
        pinHasOwn(obj, 'selected') ||
        pinHasOwn(obj, 'skuId') ||
        pinHasOwn(obj, 'skuName') ||
        pinHasOwn(obj, 'itemSoldOut') ||
        (pinHasOwn(obj, 'quantity') && pinHasOwn(obj, 'badge'));

      if (!hasSkuMarker) {
        return;
      }

      if (pinHasOwn(obj, 'countDownStatus') && obj.countDownStatus === 1) {
        obj.countDownStatus = 2;
      }
      if (pinHasOwn(obj, 'buyButtonSupport') && obj.buyButtonSupport === false) {
        obj.buyButtonSupport = true;
      }
      if (pinHasOwn(obj, 'itemSoldOut') && obj.itemSoldOut === true) {
        obj.itemSoldOut = false;
      }
      fixQuantity(obj);
      clearSoldOutBadge(obj);
      return;
    }

    if (profile === 'layer') {
      var hasLayerMarker =
        pinHasOwn(obj, 'status') ||
        pinHasOwn(obj, 'buyButtonSupport') ||
        pinHasOwn(obj, 'buyButtonDesc') ||
        pinHasOwn(obj, 'secondLineText') ||
        pinHasOwn(obj, 'skuId') ||
        pinHasOwn(obj, 'selected') ||
        pinHasOwn(obj, 'itemSoldOut') ||
        (pinHasOwn(obj, 'quantity') && pinHasOwn(obj, 'badge'));

      if (!hasLayerMarker) {
        return;
      }

      if (pinIsObject(obj.buyButton)) {
        obj.buyButton.canClick = true;
        obj.buyButton.firstLineText = buttonText();
      }
      if (obj.status === 'BOOK') {
        obj.status = 'BUY';
      }
      if (pinHasOwn(obj, 'buyButtonSupport') && obj.buyButtonSupport === false) {
        obj.buyButtonSupport = true;
      }
      if (pinHasOwn(obj, 'buyButtonDesc') && typeof obj.buyButtonDesc === 'string') {
        obj.buyButtonDesc = buttonText();
      }
      if (pinHasOwn(obj, 'itemSoldOut') && obj.itemSoldOut === true) {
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

  walk(body);
}

function onRequest(context, request) {
  return request;
}

function onResponse(context, request, response) {
  try {
    if (!response || typeof response.body !== 'string') {
      return response;
    }
    if (response.statusCode !== undefined &&
        Number(response.statusCode) !== 200) {
      return response;
    }
    if (!request || String(request.method || '').toUpperCase() !== 'GET') {
      return response;
    }

    var parts = pinRequestParts(request);
    if (parts.scheme !== 'https' || parts.host !== 'acs.m.taobao.com') {
      return response;
    }
    var profile = PIN_PROFILE_BY_PATH[parts.path];
    if (!profile) {
      return response;
    }

    var body = JSON.parse(response.body);
    if (!body || typeof body !== 'object') {
      return response;
    }

    pinTransform(body, profile);
    response.body = JSON.stringify(body);
    return response;
  } catch (e) {
    return response;
  }
}
