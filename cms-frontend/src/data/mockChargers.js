// Mock charger data for development
export const MOCK_CHARGERS = [
    {
        id: 1,
        ocppId: 'CHARGER-001',
        action: 'BootNotification',
        requestPayload: '{"chargePointVendor":"ABB","chargePointModel":"Terra 54"}',
        timestamp: '2025-12-16 18:30:15',
        response: '{"status":"Accepted","currentTime":"2025-12-16T18:30:15Z"}',
        status: 'online'
    },
    {
        id: 2,
        ocppId: 'CHARGER-002',
        action: 'StatusNotification',
        requestPayload: '{"connectorId":1,"errorCode":"NoError","status":"Charging"}',
        timestamp: '2025-12-16 18:28:42',
        response: '{"status":"Accepted"}',
        status: 'online'
    },
    {
        id: 3,
        ocppId: 'CHARGER-003',
        action: 'Heartbeat',
        requestPayload: '{}',
        timestamp: '2025-12-16 18:25:10',
        response: '{"currentTime":"2025-12-16T18:25:10Z"}',
        status: 'offline'
    },
    {
        id: 4,
        ocppId: 'CHARGER-004',
        action: 'StartTransaction',
        requestPayload: '{"connectorId":1,"idTag":"RFID12345","meterStart":0}',
        timestamp: '2025-12-16 18:20:05',
        response: '{"transactionId":1234,"status":"Accepted"}',
        status: 'online'
    },
    {
        id: 5,
        ocppId: 'CHARGER-005',
        action: 'MeterValues',
        requestPayload: '{"connectorId":1,"transactionId":1234,"meterValue":[{"timestamp":"2025-12-16T18:15:00Z"}]}',
        timestamp: '2025-12-16 18:15:30',
        response: '{"status":"Accepted"}',
        status: 'online'
    },
];
