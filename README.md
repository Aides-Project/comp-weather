# Weather for Aides

Weather 1.1.0 requires Aides 0.8.1 with Apple host capability v1 and native
presentation 4. Earlier clients should keep Weather 1.0.0. Install from the
signed official catalog when available, add Weather to an Area, then create
a named connection for each location and source. Select that connection
for the matching View and Widget. Changing provider requires a separate
choice. A failed forecast never switches providers.

Manual entry needs no system location permission. Weather reads no
favorites from the Weather app. Forecasts can be inaccurate. Do not use
this component for emergency or safety decisions.

## Open-Meteo

Enter latitude and longitude in decimal degrees (negative for south and
west), then select Celsius or Fahrenheit. With each request, the workspace
host sends the coordinates and unit to [Open-Meteo](https://open-meteo.com/en/docs).
No token is required. The Widget shows current temperature and precipitation.
The View adds wind and three days of highs and lows. Current conditions are
[model estimates](https://open-meteo.com/en/docs). Forecast times follow
the location. The last check uses your device’s time zone. This forecast
does not include alerts.

Ask Chat for Open-Meteo by the name of a configured location. If you ask
for Apple Weather, open its View or Widget instead. To refresh Open-Meteo
daily, authorize the rule separately in Area settings, review its time
zone and run limit, then run it once. A failed refresh marks the previous
result stale while authorized.
Disabling the rule clears its cache.

Data adapted from [Open-Meteo](https://open-meteo.com/) under
[CC BY 4.0](https://creativecommons.org/licenses/by/4.0/).
The [free service terms](https://open-meteo.com/en/terms) restrict use to
non-commercial purposes below 600 calls per minute, 5,000 per hour and
10,000 per day, subject to a monthly limit of 300,000. Limits can be shared
by app and IP. The data licence and access to the free API are separate.
For commercial use or higher volumes, review [the provider’s plans](https://open-meteo.com/en/pricing)
before deployment. This connector supports only the free endpoint.

Hosts with local weather limits allow up to 60 Open-Meteo attempts per
minute and 360 per hour across locations in one server process. Refreshes,
conditional requests and retries count. A service limit may apply sooner.
Wait after a rate limit. Do not retry repeatedly or change sources to
bypass a limit.

## Apple Weather

Choose **Apple Weather location** and an eligible Mac. Enter coordinates,
the location's IANA time zone (for example, Asia/Shanghai) and °C or °F
on that Mac. The signed build must qualify on both the selected Mac
and the Mac displaying the forecast. A listed Mac is a candidate. Apple
checks access when the selected Mac requests weather for the location.
The native panel receives the forecast without coordinates. Select the
source again to change location.

Open the Apple Weather View for current conditions, up to 24 hourly and
10 daily forecasts, and available alerts. The Widget provides a quick
look. Temperature and feels-like readings share the chosen unit. Wind is
in km/h, visibility in km and precipitation intensity in mm/h. Hourly
and daily precipitation chances and humidity are percentages. Forecast
times and updates use the selected location's time zone. Sunrise or sunset
can be absent. Unavailable alerts and no reported alerts are distinct.

The native display requires the [official mark and legal link](https://developer.apple.com/weatherkit/).
It retains each issuing agency, original alert text and Apple details link.
A missing mark or an expired report prevents display. This source is
restricted to the View and Widget, with no background rule, Chat operation,
script, dataset or package polling. Only the host can briefly reuse a
valid result for up to five minutes, or less if the source expires sooner.
See [WeatherKit terms, Attachment 8](https://developer.apple.com/support/terms/apple-developer-program-license-agreement/).

Availability depends on the execution Mac, region, network, service quota
and app signature. The [App ID settings](https://developer.apple.com/help/account/services/weatherkit/)
must enable both service and capability. Check the [macOS distribution matrix](https://developer.apple.com/help/account/reference/supported-capabilities-macos/)
and provisioning profile. An ad hoc signature or Developer ID alone does
not qualify. If the source is unavailable, check the selected Mac and
connection or choose Open-Meteo separately.

[WeatherKit](https://developer.apple.com/weatherkit/) includes up to 500,000
API calls per month for the entire Apple Developer Program membership.
Hosts with local weather limits allow one forecast attempt per location
grant per minute and up to 8 per minute and 300 per hour across one
desktop process. A forecast can also require an attribution request.
Local limits cannot measure the shared balance. This component does
not change subscriptions.

## 天气

1.1.0 需要 Aides 0.8.1 和 Apple 宿主能力 v1。旧客户端保留天气 1.0.0。
在领域中按地点和来源分别建立连接，并为页面和小组件选择相应连接。更新后请复核原有绑定。
手动输入地点无需系统定位，也不会读取天气 App 收藏。预报可能有误，请勿用于应急决策。

- **Open-Meteo** 由工作区主机将手填经纬度和温度单位发送至 Open-Meteo。提供当前天气和三日预报，
  不提供预警。当前天气为模型估算值，预报按地点时区显示，检查时间按设备时区显示。
  在聊天中指定 Open-Meteo 地点即可查询。每日刷新需另行授权，刷新失败会标明旧数据，关闭规则会清空对应缓存。
  数据整理自 [Open-Meteo](https://open-meteo.com/)，采用 [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/)。
  [免费接口](https://open-meteo.com/en/terms)仅限非商业用途，每分钟、每小时、每日请求数须分别低于 600、5,000、10,000 次，
  月限额 300,000 次，应用和 IP 地址共享限额。商用或增量需求请先核查[专用服务方案](https://open-meteo.com/en/pricing)。
  此连接只支持免费接口。启用本地限流的工作区主机每个服务进程每分钟最多请求 60 次，每小时最多 360 次，
  含定时刷新、条件请求和重试。触发限流后请等待。
- **Apple 天气** 需选择具备 WeatherKit 资格的 Mac，并在该设备输入经纬度、地点时区和温度单位。
  执行端和显示端均需符合签名要求。所选 Mac 向 Apple 请求预报时才会核实实际访问资格。
  仅供原生页面和小组件显示，不接入聊天或自动化。
  预报、更新时间按地点时区显示。逐小时与逐日预报、日出日落和预警受地区与服务可用性影响。
  “—” 表示来源未提供该值，预警不可用不代表没有预警。缺少官方标识或结果过期时停止展示。
  预警保留原文、发布机构和详情链接。预报最多复用五分钟，来源提前过期时以较早时间为准。
  [WeatherKit](https://developer.apple.com/weatherkit/) 按 Apple 开发者会员共享每月最多 50 万次的内含额度。
  启用本地限流的桌面端对同一地点授权每分钟最多尝试一次，每个进程合计每分钟最多 8 次、每小时最多 300 次。
  获取归因信息可能产生单独请求。本地限额无法反映共享余额，组件不会更改订阅。
  无法使用时请检查所选 Mac、签名资格和网络，或自行另选 Open-Meteo。两个来源不会自动互换。

## Reproduce the development checks

Use Node 24.12 or newer and the matching Apple v1 component tools. During
integration, set AIDES_COMPONENT_CLI to the absolute path of the candidate
cli/index.mts to compare it with the pinned revision.

~~~sh
git clone https://github.com/Aides-Project/components.git .aides-tools
git -C .aides-tools checkout --detach "$(awk -F@ '/uses: Aides-Project/{print $2}' .github/workflows/check.yml)"
export AIDES_COMPONENT_CLI="${AIDES_COMPONENT_CLI:-$PWD/.aides-tools/cli/index.mts}"
for step in inspect validate locales test package; do node "$AIDES_COMPONENT_CLI" "$step"; done
for fixture in test/fixtures/contracts*.json; do node "$AIDES_COMPONENT_CLI" test component "$fixture"; done
node --test test/*.test.mjs
node "$AIDES_COMPONENT_CLI" verify dist/*.zip dist/*.sha256
~~~

Use a disposable debug AidesServer and the [isolated developer flow](https://github.com/Aides-Project/components/blob/1e0dbc31301348e69835eaa5a08df7d876e994f8/docs/development.md#reproduce-an-isolated-installation)
to test installation, upgrade and removal. Fixtures use synthetic data.
Their URLs are placeholders. Offline previews exercise binding guidance
only for Apple Weather. A trusted native result is required to view data.
