# Weather for Aides

Development version 1.0.0 uses Aides 0.8.0 with native presentation 4.
In the signed official catalog, confirm the package once it is available.
Add it to an Area and create one connector per location. Enter latitude,
longitude and celsius or fahrenheit. Use a descriptive binding name.
Coordinates are sent to [Open-Meteo](https://open-meteo.com/en/docs) on a
forecast read. No system location permission, account or token is needed.

Select that connector for the View or Widget. Ask Chat for the forecast at
that location. Times in the forecast use the selected location. The last
check uses your display time zone. In Area settings authorize the daily
automation separately, review its time zone and run limit, then run once
to populate the cache. A failed refresh keeps the previous result marked
stale while authorized. Disable the rule to clear its cache. No user
records are written. Results are unsuitable for emergency warnings.

Weather data by [Open-Meteo](https://open-meteo.com/) under
[CC BY 4.0](https://creativecommons.org/licenses/by/4.0/), selected and
reformatted. The [free service terms](https://open-meteo.com/en/terms)
limit this configuration to non-commercial use below 600 calls per minute,
5,000 per hour and 10,000 per day. Counts can be shared by IP and app.
Commercial deployments require separate terms before use.

## 天气

每个地点建立一个连接，手动填写经纬度和温度单位。读取时只向 Open-Meteo 发送地点、单位和固定预报参数。
页面和小组件显示当前气温、降水、上次检查时间与缓存状态。页面另列未来三天最高和最低温。
需要离线缓存时，在领域设置中另行授权每日刷新并执行一次。刷新失败会标明旧数据。免费服务限非商业使用。


## Reproduce the development checks

~~~sh
git clone https://github.com/Aides-Project/components.git .aides-tools
git -C .aides-tools checkout --detach "$(awk -F@ '/uses: Aides-Project/{print $2}' .github/workflows/check.yml)"
node .aides-tools/cli/index.mts validate
node .aides-tools/cli/index.mts locales
node .aides-tools/cli/index.mts test
node --test test/*.test.mjs
node .aides-tools/cli/index.mts package
node .aides-tools/cli/index.mts verify dist/*.zip dist/*.sha256
~~~

Use a disposable debug AidesServer and the [isolated developer flow](https://github.com/Aides-Project/components/blob/f03f5dccee3d99d7ae541014ed22cc97dadfaa89/docs/development.md#reproduce-an-isolated-installation) for ZIP checks. Production uses only the official signed catalog.
