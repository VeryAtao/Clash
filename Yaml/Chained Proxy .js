// Clash Verge Rev 扩展脚本 / Clash Party JavaScript 覆写
// 链路：本机 -> 🇭🇰 香港节点 -> 🏠住宅出口-勿选 (socks5) -> 目标站点
// 展示：在「🇺🇸 美国节点」代理组中显示

const SOCKS5_PROXY = {
  name: "链式代理",// 代理名称
  server: "",// 服务器地址
  port: ,// 端口号
  username: "",// 用户名
  password: "",// 密码
  relayGroup: "🇭🇰 香港节点",// 前置代理
  targetGroup: "🇺🇸 美国节点",// 代理组
};

function appendExcludeFilter(existing, nameToExclude) {
  if (!existing) return nameToExclude;
  const parts = String(existing).split("|").map((s) => s.trim()).filter(Boolean);
  if (!parts.includes(nameToExclude)) {
	parts.push(nameToExclude);
  }
  return parts.join("|");
}

function main(config, profileName) {
  config.proxies = config.proxies || [];
  config["proxy-groups"] = config["proxy-groups"] || [];

  const groups = config["proxy-groups"];
  const { name, server, port, username, password, relayGroup, targetGroup } = SOCKS5_PROXY;

  // 1. 避免自动收节点的代理组把该出口节点吸进去，防止回环
  for (const g of groups) {
	if (g.name === targetGroup) continue;
	if (g["include-all"] || g["include-all-proxies"]) {
	  g["exclude-filter"] = appendExcludeFilter(g["exclude-filter"], name);
	}
  }

  // 2. 写入或替换 socks5 节点，指定 dialer-proxy 为香港节点组
  config.proxies = config.proxies.filter((p) => p.name !== name);
  config.proxies.push({
	name,
	type: "socks5",
	server,
	port: Number(port),
	username,
	password,
	udp: true,
	"dialer-proxy": relayGroup,
  });

  // 3. 加入「🇺🇸 美国节点」代理组显示
  const usGroup = groups.find((g) => g.name === targetGroup);
  if (usGroup) {
	usGroup.proxies = usGroup.proxies || [];
	if (!usGroup.proxies.includes(name)) {
	  usGroup.proxies.unshift(name);
	}
  }

  return config;
}