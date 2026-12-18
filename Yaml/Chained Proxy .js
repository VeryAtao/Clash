const SOCKS5_PROXY = {
  name: "链式代理",
  server: "",  / 服务器 IP 地址
  port: ,      / 端口号
  username: "",/ 用户名
  password: "",/ 密码
  relayGroup: "🇭🇰 香港节点",
  targetGroup: "🇺🇸 美国节点"
};

function appendExcludeFilter(existing, nameToExclude) {
  if (!existing) return nameToExclude;
  var parts = String(existing).split("|");
  var out = [];
  for (var i = 0; i < parts.length; i++) {
    var s = parts[i].replace(/^\s+|\s+$/g, "");
    if (s && out.indexOf(s) === -1) out.push(s);
  }
  if (out.indexOf(nameToExclude) === -1) out.push(nameToExclude);
  return out.join("|");
}

function main(config) {
  if (!config.proxies) config.proxies = [];
  if (!config["proxy-groups"]) config["proxy-groups"] = [];

  var groups = config["proxy-groups"];
  var pCfg = SOCKS5_PROXY;

  for (var i = 0; i < groups.length; i++) {
    var g = groups[i];
    if (g.name === pCfg.targetGroup) continue;
    if (g["include-all"] || g["include-all-proxies"]) {
      g["exclude-filter"] = appendExcludeFilter(g["exclude-filter"], pCfg.name);
    }
  }

  var filtered = [];
  for (var j = 0; j < config.proxies.length; j++) {
    if (config.proxies[j].name !== pCfg.name) filtered.push(config.proxies[j]);
  }
  filtered.push({
    name: pCfg.name,
    type: "socks5",
    server: pCfg.server,
    port: Number(pCfg.port),
    username: pCfg.username,
    password: pCfg.password,
    udp: true,
    "dialer-proxy": pCfg.relayGroup
  });
  config.proxies = filtered;

  for (var k = 0; k < groups.length; k++) {
    if (groups[k].name === pCfg.targetGroup) {
      if (!groups[k].proxies) groups[k].proxies = [];
      if (groups[k].proxies.indexOf(pCfg.name) === -1) {
        groups[k].proxies.unshift(pCfg.name);
      }
      break;
    }
  }

  return config;
}
