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

Enter latitude, longitude and a temperature unit. Each forecast request
sends coordinates and unit to [Open-Meteo](https://open-meteo.com/en/docs).
No token is required. The Widget shows current temperature and precipitation.
The View adds wind and three days of highs and lows. Observation times
follow the location. The last check uses your device's time zone. This
forecast does not include alerts.

Ask Chat for Open-Meteo by location. To refresh daily, authorize the rule
separately in Area settings, review its time zone and run limit, then run
it once. A failed refresh marks the previous result stale while authorized.
Disabling the rule clears its cache.

Data adapted from [Open-Meteo](https://open-meteo.com/) under
[CC BY 4.0](https://creativecommons.org/licenses/by/4.0/).
The [free service terms](https://open-meteo.com/en/terms) restrict use to
non-commercial purposes below 600 calls per minute, 5,000 per hour and
10,000 per day, subject to a monthly limit of 300,000. Limits can be shared
by app and IP. Review separate terms before commercial deployment.

## Apple Weather

Choose **Apple Weather location** and an eligible Mac. Enter coordinates,
the location's IANA time zone (for example, Asia/Shanghai) and °C or °F
on that Mac. Authorize the forecast there. The selected Mac sends the
location to WeatherKit. The component receives a display projection
without coordinates. Re-select the source to change location.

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
valid result. See [WeatherKit terms, Attachment 8](https://developer.apple.com/support/terms/apple-developer-program-license-agreement/).

Availability depends on the execution Mac, region, network, service quota
and app signature. The [App ID settings](https://developer.apple.com/help/account/services/weatherkit/)
must enable both service and capability. Check the [macOS distribution matrix](https://developer.apple.com/help/account/reference/supported-capabilities-macos/)
and provisioning profile. An ad hoc signature or Developer ID alone does
not qualify. If the source is unavailable, check the selected Mac and
connection or choose Open-Meteo separately.

## 天气

1.1.0 需要 Aides 0.8.1 和 Apple 宿主能力 v1。旧客户端保留天气 1.0.0。
在领域中按地点和来源分别建立连接，并为页面和小组件选择相应连接。更新后请复核原有绑定。
手动输入地点无需系统定位，也不会读取天气 App 收藏。预报可能有误，请勿用于应急决策。

- **Open-Meteo** 会将手填经纬度和温度单位发送至 Open-Meteo。提供当前天气和三日预报，
  不提供预警。观测按地点时间显示，检查按设备时区显示。可在聊天中查询，另行授权每日刷新。
  刷新失败会标明旧数据，关闭规则会清空对应缓存。免费服务仅限非商业用途。
- **Apple 天气** 需选择具备 WeatherKit 资格的 Mac，并在该设备输入经纬度、地点时区和温度单位。
  由所选 Mac 向 Apple 请求预报。仅供原生页面和小组件显示，不接入聊天或自动化。
  预报、更新时间按地点时区显示。逐小时与逐日预报、日出日落和预警受地区与服务可用性影响。
  “—” 表示来源未提供该值，预警不可用不代表没有预警。缺少官方标识或结果过期时停止展示。
  无法使用时请检查所选 Mac、签名资格和网络，或自行另选 Open-Meteo。两个来源不会自动互换。

## Reproduce the development checks

Use Node 24.12 or newer and the matching Apple v1 component tools. During
integration, set AIDES_COMPONENT_CLI to the reviewed 0.8.1 tools checkout
if the workflow pin still points to an older revision.

~~~sh
git clone https://github.com/Aides-Project/components.git .aides-tools
git -C .aides-tools checkout --detach "$(awk -F@ '/uses: Aides-Project/{print $2}' .github/workflows/check.yml)"
export AIDES_COMPONENT_CLI="${AIDES_COMPONENT_CLI:-$PWD/.aides-tools/cli/index.mts}"
for step in inspect validate locales test package; do node "$AIDES_COMPONENT_CLI" "$step"; done
for fixture in test/fixtures/contracts*.json; do node "$AIDES_COMPONENT_CLI" test component "$fixture"; done
node --test test/*.test.mjs
node "$AIDES_COMPONENT_CLI" verify dist/*.zip dist/*.sha256
~~~

Use a disposable debug AidesServer and the [isolated developer flow](https://github.com/Aides-Project/components/blob/e1337eb75ffa3eab055106543100abb69d5bdae2/docs/development.md#reproduce-an-isolated-installation)
to test installation, upgrade and removal. Fixtures use synthetic data.
Their URLs are placeholders. Offline previews exercise binding guidance
only for Apple Weather. A trusted native result is required to view data.
