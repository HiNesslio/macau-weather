import test from 'node:test';
import assert from 'node:assert/strict';
import { inferScene, solarState, hourlyWeather, WMO_WEATHER } from '../assets/weather-state.js';
test('observed conditions select sky, rain and fog without user choices',()=>{
 for(const [description,scene] of [['多雲','cloudy'],['多雲，部份時間有陽光','partly'],['有幾陣雨','showers'],['雷雨','thunderRain'],['雷暴','thunder'],['大雨','heavy'],['薄霧','mist'],['天晴，沒有雨','sunny']])assert.equal(inferScene(description),scene);
 assert.equal(inferScene('資料更新中'),null);assert.equal(inferScene(null),null);
});
test('sunrise and sunset create continuous transitions and an automatic night state',()=>{
 const solar=[{sunrise:Date.parse('2026-11-05T06:30:00+08:00')/1000,sunset:Date.parse('2026-11-05T17:45:00+08:00')/1000}];
 const state=time=>solarState(new Date('2026-11-05T'+time+'+08:00'),solar);
 assert.equal(state('05:00:00').night,true);assert.equal(state('12:00:00').daylight,1);assert.equal(state('21:00:00').daylight,0);
 assert.ok(state('06:20:00').daylight<state('06:40:00').daylight);assert.ok(state('17:30:00').daylight>state('17:50:00').daylight);
 assert.equal(state('17:45:00').night,true);
});
test('Macau astronomical fallback handles night, midday and the next local day',()=>{
 assert.equal(solarState(new Date('2026-11-05T21:00:00+08:00')).night,true);
 assert.equal(solarState(new Date('2026-11-05T12:00:00+08:00')).night,false);
 assert.equal(solarState(new Date('2026-11-06T00:01:00+08:00')).night,true);
});

test('SMG codes take precedence over mixed descriptions and distinguish squalls', () => {
 assert.equal(inferScene('多雲，早晚有微雨', '03'), 'cloudy');
 assert.equal(inferScene('雷暴', '24'), 'squallThunder');
 assert.equal(inferScene('雷暴', '25'), 'thunder');
 assert.equal(inferScene('有驟雨', 'unknown'), 'showers');
});

test('every documented WMO condition maps to an intentional SVG, with accurate night and missing states',()=>{
 const codes=[0,1,2,3,45,48,51,53,55,56,57,61,63,65,66,67,71,73,75,77,80,81,82,85,86,95,96,97,99];
 assert.deepEqual(Object.keys(WMO_WEATHER).map(Number),codes);
 const time='2026-12-18T12:00:00+08:00';
 assert.equal(hourlyWeather(80,time).icon,'showers');assert.equal(hourlyWeather(82,time).icon,'heavy');
 assert.equal(hourlyWeather(95,time).icon,'thunder');assert.equal(hourlyWeather(53,time).icon,'drizzle');
 assert.equal(hourlyWeather(75,time).icon,'snow');assert.equal(hourlyWeather(null,time).icon,'unknown');
 assert.equal(hourlyWeather(42,time).icon,'unknown');assert.equal(hourlyWeather(0,'2026-12-18T22:00:00+08:00').icon,'moon');
 assert.equal(hourlyWeather(2,'2026-12-18T22:00:00+08:00').icon,'partly-night');
});
