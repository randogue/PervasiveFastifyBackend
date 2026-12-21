import mqtt from "mqtt";
import { db } from "./firebase.js";


//always do this before running npm start (also start mqtt before running npm start)
//$env:mqttUrl = "mqtt://localhost:1883"

//mqtt username and password is only used when the mqtt have security
//but currently, the project does not have hivemq security nor allowd-all extension disabled
//$env:mqttUsername = ""

//$env:mqttPassword = ""


const mqttUrl = process.env.mqttUrl || "mqtt://localhost:1883";
const clientId = "SEntry-BackendServer";
const topic = "sensor/#"; //'+' for one level wildcard, '#' for every level wildcard



//function to start mqtt
export function StartMqtt() {
    //create a client to connect to mqtt
    const client = mqtt.connect(
        mqttUrl,
        {
            clientId: clientId,
            clean: true,
            reconnectPeriod: 5000
        }
    );

    //listen to connection, if it connects, subscribe to topic
    client.on('connect', function() {
        //client has connected to mqtt
        console.log('Connected to an mqtt');

        //subscribe to the topic
        client.subscribe(topic, function(error) {
            //if error exist
            if (error) {
                //
                console.error('Failed to subscribe to the topic', error);
            }
            //if error does not happened
            else {
                //
                console.log('Subscribed to the topic');
            }
        });
    });

    //listen for any incoming message
    client.on(
        'message',
        async function (topic, payload) {

            //process the payload
            try {
                //extract the payload
                const data = JSON.parse(payload);

                //process the data and validate it's content
                const device = {};
                if (
                    data.user_id !== undefined && /*ensure device ownership has been inputted*/
                    data.device_id !== undefined && /*determine which device*/
                    data.state !== undefined /*define the state*/
                    )
                {
                    //insert for update
                    device.device_id = data.device_id;
                    device.user_id = data.user_id;
                    device.state = (data.state === 'closed')? 'closed': 'open';
                }
                else {
                    //exit
                    console.error('Invalid payload');
                    return; //will not run the catch block
                }

                //if all is clear, log it
                const date = new Date();
                const timestamp =
                    '' + date.getFullYear() +
                    '-' + ((date.getMonth() / 10 >= 1)? date.getMonth() : '0'+date.getMonth()) +
                    '-' + ((date.getDate() / 10 >= 1)? date.getDate() : '0'+date.getDate()) +
                    '+' + ((date.getHours()/10>=1)? date.getHours() : '0'+date.getHours()) +
                    '-' + ((date.getMinutes()/10>=1)? date.getMinutes() : '0'+date.getMinutes()) +
                    '-' + ((date.getSeconds()/10>=1)? date.getSeconds(): '0'+date.getSeconds()) +
                    '-' + ((date.getMilliseconds()/100>=1)? date.getMilliseconds() : ((date.getMilliseconds()/10>=1)? '0'+date.getMilliseconds() : '00'+date.getMilliseconds()))
                    ;
                const log = {
                    log_id: "log_" + timestamp + "_" + device.device_id,
                    device_id: device.device_id,
                    state: device.state,
                    timestamp: timestamp
                };
                const logRef = db.ref('logs/'+device.user_id+'/'+log.log_id).set(log);

                //and then update the device / create device
                const deviceRef = db.ref('devices/' + device.device_id);
                deviceRef.transaction(function (existingDevice) {
                    //if device exist
                    if (existingDevice !== null) {
                        //update it
                        return {
                            ...existingDevice,
                            device_id: device.device_id,
                            state: device.state
                        };
                    }
                    else {
                        //create a new one with blank slate
                        return {
                            device_id: device.device_id,
                            device_name: 'New Device',
                            device_type: 'window',
                            state: device.state,
                            x: 0,
                            y: 0
                        }
                    }
                });
            }

            catch(error) {
                //error happened mid process
                console.error('Failed to process mqtt payload', error);
            }

        }
    );

};

























































