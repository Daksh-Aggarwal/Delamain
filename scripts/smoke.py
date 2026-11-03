#!/usr/bin/env python3
"""Exercise the real API against a LOCAL disposable seeded database.
Creates a test trip and booking history; it leaves the trip cancelled.
Run: python3 scripts/smoke.py [http://localhost:8080/api]
"""
import concurrent.futures
import datetime
import json
import sys
import urllib.request
import urllib.error

BASE = sys.argv[1] if len(sys.argv) > 1 else 'http://localhost:8080/api'

def request(method, path, body=None, token=None, expected=200):
    headers = {'Content-Type': 'application/json', 'Origin': 'http://localhost:4173'}
    if token:
        headers['Authorization'] = 'Bearer ' + token
    req = urllib.request.Request(BASE + path, data=json.dumps(body).encode() if body is not None else None, headers=headers, method=method)
    try:
        with urllib.request.urlopen(req, timeout=15) as r:
            status, response, cors = r.status, json.load(r), r.headers.get('Access-Control-Allow-Origin')
    except urllib.error.HTTPError as e:
        status, response, cors = e.code, json.load(e), e.headers.get('Access-Control-Allow-Origin')
    assert status == expected, (method, path, status, response)
    assert cors == '*', ('Development CORS missing', path, cors)
    if status >= 400:
        assert set(response) == {'error', 'message'}, response
    return response

def login(name):
    return request('POST', '/auth/login', {'email': name+'@ridealong.test', 'password':'password123'})['token']

request('GET', '/me', expected=401)
request('POST', '/auth/login', {'email':'meera@ridealong.test','password':'wrong'}, expected=401)
driver, rider, other = [login(n) for n in ['arjun','meera','kabir']]
assert request('GET','/me',token=rider)['name'] == 'Meera Sharma'
request('GET','/trips/99999999',token=rider,expected=404)
request('POST','/trips/search',{},rider,400)
print('PASS authentication, validation, ownership-ready JWTs and CORS')

date = (datetime.date.today() + datetime.timedelta(days=1)).isoformat()
p = {'lat':30.483,'lng':76.593,'label':'Rajpura'}
d = {'lat':29.3909,'lng':76.9635,'label':'Panipat'}
search = {'pickup':p,'dropoff':d,'date':date,'seats':1}
assert len(request('POST','/trips/search',search,rider)) >= 1
assert not request('POST','/trips/search',{**search,'pickup':d,'dropoff':p},rider)
points = [{'lat':30.3398,'lng':76.3869,'label':'Patiala'},p,{'lat':30.3782,'lng':76.7767,'label':'Ambala'},d,{'lat':28.6139,'lng':77.209,'label':'Delhi'}]
trip = request('POST','/trips',{'originLabel':'Patiala (smoke test)','destLabel':'Delhi','departureTime':date+'T09:45:00','seats':1,'totalPrice':780,'points':points},driver,201)['trip']
tid = trip['id']
assert all(m['trip']['id'] != tid for m in request('POST','/trips/search',search,driver))
match = next(m for m in request('POST','/trips/search',search,rider) if m['trip']['id']==tid)
assert 0 < match['fare'] < 780
body = {'pickup':p,'dropoff':d,'seats':1}
request('POST',f'/trips/{tid}/bookings',body,driver,403)
a = request('POST',f'/trips/{tid}/bookings',body,rider,201)
b = request('POST',f'/trips/{tid}/bookings',body,other,201)
assert a['fare'] == match['fare']
request('POST',f'/trips/{tid}/bookings',body,rider,409)
request('GET',f'/trips/{tid}/bookings',token=rider,expected=403)
request('POST',f'/bookings/{a["id"]}/accept',{},rider,403)
print('PASS trip creation, matching, proportional fare, duplicate and ownership checks')

def accept(booking):
    req = urllib.request.Request(BASE+f'/bookings/{booking["id"]}/accept', data=b'{}',headers={'Content-Type':'application/json','Authorization':'Bearer '+driver},method='POST')
    try:
        with urllib.request.urlopen(req,timeout=15) as res: return booking, res.status
    except urllib.error.HTTPError as e: return booking,e.code
with concurrent.futures.ThreadPoolExecutor(max_workers=2) as pool:
    outcomes=list(pool.map(accept,[a,b]))
assert sorted(code for _,code in outcomes)==[200,409], outcomes
winner=next(booking for booking,code in outcomes if code==200)
loser=next(booking for booking,code in outcomes if code==409)
assert not any(m['trip']['id']==tid for m in request('POST','/trips/search',search,rider))
request('POST',f'/bookings/{loser["id"]}/reject',{},driver)
request('POST',f'/bookings/{winner["id"]}/cancel',{},rider if winner['riderId']==a['riderId'] else other)
assert request('GET',f'/trips/{tid}',token=rider)['seatsLeft']==1
print('PASS simultaneous acceptance: exactly one seat reserved, cancellation releases it')

c = request('POST',f'/trips/{tid}/bookings',body,rider,201)
request('POST',f'/bookings/{c["id"]}/accept',{},driver)
request('POST',f'/trips/{tid}/cancel',{},driver)
assert request('GET',f'/trips/{tid}',token=rider)['trip']['status']=='CANCELLED'
assert all(b['status'] in ['REJECTED','CANCELLED'] for b in request('GET',f'/trips/{tid}/bookings',token=driver))
request('POST',f'/trips/{tid}/bookings',body,rider,409)
print('PASS trip cancellation cascades to bookings; cancelled trips cannot be booked')
print('All end-to-end smoke checks passed.')
