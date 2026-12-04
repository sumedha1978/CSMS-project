import ws from 'k6/ws';
import { check, sleep } from 'k6';
import { uuidv4 } from 'https://jslib.k6.io/k6-utils/1.4.0/index.js';

export const options = {
  stages: [
    { duration: '30s', target: 20 }, // Ramp up to 20 virtual chargers
    { duration: '1m', target: 20 },  // Stay at 20 virtual chargers
    { duration: '10s', target: 0 },  // Ramp down to 0
  ],
  thresholds: {
    ws_session_duration: ['max>=0'], // Dummy threshold to track WS connection length
  },
};

const CHARGERS = [
  { id: "CHARGER_004", token: "6052f820-a5e0-492a-8b40-9443873df35b" },
  { id: "CHARGER_005", token: "5b670446-6afb-44ce-9337-df8acbdf6e43" },
  { id: "CHARGER_006", token: "347a776e-7198-4dd6-a699-91bc32fc24ea" },
  { id: "CHARGER_007", token: "5723e064-efa4-45e9-8209-45deee08f4c7" },
  { id: "C0012", token: "1b8df5a5-37fc-4254-a80f-95a3d83dc77e" },
  { id: "adasd", token: "0ebdf0b5-33ec-4b03-851d-e663db0b3ac1" },
  { id: "CHARGER_003", token: "2365f48c-cfa2-493f-a4ad-4f104267a922" },
  { id: "CP_001", token: "efa8022f-fb42-4892-9db8-55ec18ef644f" },
  { id: "CHARGER_01", token: "7bebdbcb-55ea-4968-83ff-14cbd667fa2c" },
  { id: "CP_TEST_LOCATION", token: "46491306-7204-4d53-b4dc-ce63f6e59340" }
];

export default function () {
  const vuId = __VU;
  const charger = CHARGERS[vuId % CHARGERS.length];
  // Point to the API Gateway port 18080 or direct to gateway 18089. Gateway is best.
  const targetHost = __ENV.CMS_HOST || 'localhost:18089';
  const url = `ws://${targetHost}/ws/ocpp/${charger.id}?token=${charger.token}`;

  const res = ws.connect(url, { headers: { 'Sec-WebSocket-Protocol': 'ocpp1.6' } }, function (socket) {
    socket.on('open', function () {
      console.log(`[VU ${vuId}] Connected charger: ${charger.id}`);

      // 1. BootNotification
      socket.send(JSON.stringify([2, uuidv4(), "BootNotification", {
        chargePointVendor: "Alfen BV",
        chargePointModel: "Eve Multi",
        chargePointSerialNumber: `MULTI-${charger.id}`,
        firmwareVersion: "v2.0.0"
      }]));

      // 2. StatusNotification
      socket.setTimeout(function () {
        socket.send(JSON.stringify([2, uuidv4(), "StatusNotification", {
          connectorId: 1,
          errorCode: "NoError",
          status: "Available",
          timestamp: new Date().toISOString()
        }]));
      }, 1000);

      // 3. Authorize
      socket.setTimeout(function () {
        socket.send(JSON.stringify([2, uuidv4(), "Authorize", { idTag: String(vuId) }]));
      }, 2000);

      // 4. StartTransaction
      socket.setTimeout(function () {
        socket.send(JSON.stringify([2, uuidv4(), "StartTransaction", {
          connectorId: 1,
          idTag: String(vuId),
          meterStart: 1000,
          timestamp: new Date().toISOString()
        }]));
      }, 3000);

      // 5. Periodic MeterValues (every 15 seconds)
      const intervalId = socket.setInterval(function () {
        socket.send(JSON.stringify([2, uuidv4(), "MeterValues", {
          connectorId: 1,
          transactionId: 1000 + vuId,
          meterValue: [{
            timestamp: new Date().toISOString(),
            sampledValue: [
              {
                value: String(1000 + Math.floor(Math.random() * 500)),
                context: "Sample.Periodic",
                format: "Raw",
                measurand: "Energy.Active.Import.Register",
                unit: "Wh"
              },
              {
                value: String(7400),
                context: "Sample.Periodic",
                format: "Raw",
                measurand: "Power.Active.Import",
                unit: "W"
              }
            ]
          }]
        }]));
      }, 15000);

      // 6. StopTransaction (after 45s)
      socket.setTimeout(function () {
        socket.clearInterval(intervalId);
        socket.send(JSON.stringify([2, uuidv4(), "StopTransaction", {
          transactionId: 1000 + vuId,
          meterStop: 2500,
          timestamp: new Date().toISOString(),
          reason: "Local",
          idTag: String(vuId)
        }]));
      }, 45000);

      // 7. Close Connection
      socket.setTimeout(function () {
        socket.close();
      }, 50000);
    });

    socket.on('message', function (message) {
      // Optional logging for debugging response messages
      // console.log(`[VU ${vuId}] Received: ${message}`);
    });

    socket.on('close', function () {
      console.log(`[VU ${vuId}] Disconnected`);
    });

    socket.on('error', function (e) {
      console.error(`[VU ${vuId}] Socket error: ${e.error()}`);
    });
  });

  check(res, { 'status is 101': (r) => r && r.status === 101 });
}
