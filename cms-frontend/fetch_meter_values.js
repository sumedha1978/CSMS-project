import axios from 'axios';
const BASE_URL = 'http://172.25.10.247:8087';

async function fetchMeters() {
  try {
    const chargers = await axios.get(`${BASE_URL}/api/chargers`);
    const cId = chargers.data.data[0]?.chargerId || chargers.data.data[0]?.id || 'CHARGER_007';
    console.log('Charger:', cId);

    const logs = await axios.get(`${BASE_URL}/api/ocpp/logs/charger/${cId}`);
    let txnId = null;
    let connId = null;
    const array = Array.isArray(logs.data.data) ? logs.data.data : logs.data.data?.data.data || [];
    for (const l of array) {
      if (l.messageType === 'StartTransaction' || l.messageType === 'StopTransaction') {
        try {
          const req = JSON.parse(l.requestPayload || '{}');
          const res = JSON.parse(l.responsePayload || '{}');
          txnId = req.transactionId || res.transactionId;
          connId = req.connectorId;
          if (txnId) break;
        } catch (e) { }
      }
    }
    console.log('TxnId:', txnId, 'ConnId:', connId);
    if (!txnId) return;

    const meters = await axios.get(`${BASE_URL}/api/ocpp/meter-values/filter?chargerId=${cId}&connectorId=${connId}&transactionId=${txnId}`);
    console.log('Meters response format:');
    console.log(JSON.stringify(meters.data.data, null, 2).slice(0, 500));
  } catch (err) {
    console.error(err.message);
  }
}
fetchMeters();
