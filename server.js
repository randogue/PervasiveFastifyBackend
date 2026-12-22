//get the fastify module
import Fastify from 'fastify';

//get firebase.js's db object
import { db } from './firebase.js';

//get the authentication function
import { loginUser, registerUser, requireAuth } from './authService.js';

//get schemas
import { Schematics } from './schematicsHolder.js';

//get the function to start mqtt
import { StartMqtt } from './mqtt.js';

//get the cors plugin
import { fastifyCors } from '@fastify/cors';




/*======================================== Initialization ========================================*/

//create a fastify object
const fastify = Fastify({
  logger: true
});

//register cors plugin to enable cross origin resource sharing
await fastify.register(fastifyCors, {
  origin: '*',
  methods: ['GET', 'POST', 'PATCH', 'DELETE'],
  allowedHeaders: ['Content-Type', 'Authorization', 'Accept', 'Cache-Control'],
  credentials: true
});






/*======================================== Routes/Methods ========================================*/

//create http method for "GET/" which returns a json with greeting inside it
fastify.get(
  '/',
  async function (request, reply) { //asynchronous function call (allows the use of await). request: incoming request, reply: allows contol over outgoing reply
    return { message: '"GET/" is called' };
  }
); //this creates a route where when a matching request is received, fastify runs the function





//get many devices from one user
fastify.get(
  '/devices',
  { preHandler: requireAuth },
  async function (request, reply) {
    //get the param
    const user_id = request.user.uid;

    //get snapshot
    const snapshot = await db
      .ref('devices')
      .orderByChild("user_id")
      .equalTo(user_id)
      .get();

    //prepare an empty array that will be returned
    const devices = [];

    //each child snapshot within the devices snapshot, will be listed into the devices array
    snapshot.forEach((childSnapshot) => {
      devices.push({
        ...childSnapshot.val()
      });
    });

    //if no data was found
    if (devices.length < 1) {
      return reply.code(404).send({ message: 'Data not found' });
    }
    //return devices
    return reply.send({data: devices});
  }
);



//get one device from one user
fastify.get(
  '/devices/:device_id',
  { preHandler: requireAuth, schema: Schematics.device_paramSchema },
  async function (request, reply) {
    //get the param
    const user_id = request.user.uid;
    const device_id = request.params.device_id.trim();

    //get snapshot
    const snapshot = await db
      .ref('devices/'+device_id)
      .get();
    const device = {...snapshot.val()};

    //validate user and data
    if (device.user_id !== user_id) {
      return reply.code(404).send({ message: 'Data not found' });
    }

    //return devices
    return reply.send({data: device});
  }
);



//get many rooms from one user
fastify.get(
  '/rooms',
  { preHandler: requireAuth },
  async function (request, reply) {
    //get the param
    const user_id = request.user.uid;

    //get snapshot
    const snapshot = await db
      .ref('rooms')
      .orderByChild("user_id")
      .equalTo(user_id)
      .get();

    //prepare an empty array that will be returned
    const rooms = [];

    //each child snapshot within the rooms snapshot, will be listed into the rooms array
    snapshot.forEach((childSnapshot) => {
      rooms.push({
        ...childSnapshot.val()
      });
    });

    //if no data was found
    if (rooms.length < 1) {
      return reply.code(404).send({ message: 'Data not found' });
    }
    //return rooms
    return reply.send({data: rooms});
  }
);



//get one room from one user
fastify.get(
  '/rooms/:room_id',
  { preHandler: requireAuth, schema: Schematics.room_paramSchema },
  async function (request, reply) {
    //get the param
    const user_id = request.user.uid;
    const room_id = request.params.room_id.trim();

    //get snapshot
    const snapshot = await db
      .ref('rooms/'+room_id)
      .get();
    const room = {...snapshot.val()};

    //validate user and data
    if (room.user_id !== user_id) {
      return reply.code(404).send({ message: 'Data not found' });
    }

    //return room
    return reply.send({data: room});
  }
);



//get many logs from one user
fastify.get(
  '/logs',
  { preHandler: requireAuth },
  async function (request, reply) {
    //get the param
    const user_id = request.user.uid;

    //get snapshot
    const snapshot = await db
      .ref('logs/' + user_id)
      .orderByKey()
      .limitToLast(50)
      .get();

    //prepare an empty array that will be returned
    const logs = [];

    //each child snapshot within the logs snapshot, will be listed into the logs array
    snapshot.forEach((childSnapshot) => {
      logs.push({
        ...childSnapshot.val()
      });
    });

    //if no data was found
    if (logs.length < 1) {
      return reply.code(404).send({ message: 'Data not found' });
    }
    //return logs
    return reply.send({data: logs});
  }
);



//get one log from one user
fastify.get(
  '/logs/:log_id',
  { preHandler: requireAuth, schema: Schematics.log_paramSchema },
  async function (request, reply) {
    //get the param
    const user_id = request.user.uid;
    const log_id = request.params.log_id.trim();

    //get snapshot
    const snapshot = await db
      .ref('logs/' + user_id + '/' + log_id)
      .get();

    //prepare an empty array that will be returned
    const log = {...snapshot.val()};

    //validate data
    if (log.log_id !== log_id) {
      return reply.code(404).send({ message: 'Data not found' });
    }

    //return logs
    return reply.send({data: log});
  }
);



//get many logs from one device
fastify.get(
  '/devices/:device_id/logs',
  { preHandler: requireAuth, schema: Schematics.device_paramSchema },
  async function (request, reply) {
    //get the param
    const user_id = request.user.uid;
    const device_id = request.params.device_id.trim();

    //get snapshot
    const snapshot = await db
      .ref('logs/' + user_id + '/')
      .orderByChild('device_id')
      .equalTo(device_id)
      .limitToLast(50)
      .get();

    //prepare an empty array that will be returned
    const logs = [];

    //insert array with the log data that fits the specified log_id
    snapshot.forEach((childSnapshot) => {
      if (childSnapshot.child('device_id').val() === device_id) {
        logs.push({
          ...childSnapshot.val()
        });
      }
    });

    //if no data was found
    if (logs.length < 1) {
      return reply.code(404).send({ message: 'Data not found' });
    }
    //return logs
    return reply.send({data: logs});
  }
);



//get one log from one device
fastify.get(
  '/devices/:device_id/logs/:log_id',
  { preHandler: requireAuth, schema: Schematics.device_log_paramSchema },
  async function (request, reply) {
    //get the param
    const user_id = request.user.uid;
    const device_id = request.params.device_id.trim();
    const log_id = request.params.log_id.trim();

    //get snapshot
    const snapshot = await db
      .ref('logs/' + user_id + '/' + log_id)
      .get();
    const log = {...snapshot.val()};

    //validate data
    if (log.device_id !== device_id) {
      return reply.code(404).send({ message: 'Data not found' });
    }

    //return logs
    return reply.send({data: log});
  }
);



//get many logs from one room
fastify.get(
  '/rooms/:room_id/logs',
  { preHandler: requireAuth, schema: Schematics.room_paramSchema },
  async function (request, reply) {
    //get the param
    const user_id = request.user.uid;
    const room_id = request.params.room_id.trim();

    //validate room
    const roomSnapshot = await db
      .ref('rooms/' + room_id)
      .get();
    const room = {...roomSnapshot.val()};
    //if room's user_id does not match
    if (room.user_id !== user_id) {
      return reply.code(404).send({message: 'Data not found'});
    }

    //get devices id from rdlinks based on the validated room
    const rdlinkSnapshot = await db
      .ref('room_device_links')
      .orderByChild('room_id')
      .equalTo(room_id)
      .get();
    const devices = [];
    rdlinkSnapshot.forEach(function (childSnapshot) {
      const rdlink = {...childSnapshot.val()};
      devices.push(rdlink.device_id);
    });

    //get snapshot based on the room's device id //note: this is very inefficient, "what if '/log/userid' contains too many logs?". with that in mind, the more log a user have, the bigger the firebase bandwidth usage. but limiting this first query might result in empty logs (other rooms get a lot of log insert).
    //note: solution 1, query each device instead and limit it (so there is on missing log). new problem: the more device a room have, the more API calls toward firebase. additionally, there is still the need to sort them out according to timeline.
    //note: solution 2, limit the first query, even though it might lead to missing data.
    //note: solution 3, query just like solution 1, and then dump an unsorted data to front end. front end must sort it by themself.
    //note: solution 4, should have used sql instead of firebase
    const snapshot = await db
      .ref('logs/' + user_id + '/')
      .orderByKey()
      .limitToLast(80) /*currently, used solution 2 //limitation: there might be missing data when other rooms often get log inserts*/
      .get();

    //prepare an empty array that will be returned
    const logs = [];

    //insert array with the log data that fits the devices id found in room's rdlinks
    snapshot.forEach(function (childSnapshot) {
      if (devices.includes(childSnapshot.child('device_id').val())) {
        logs.push({...childSnapshot.val()});
      }
    });

    //if no data was found
    if (logs.length < 1) {
      return reply.code(404).send({ message: 'Data not found' });
    }
    //return log
    return reply.send({data: logs});
  }
);



//get one log from one room
fastify.get(
  '/rooms/:room_id/logs/:log_id',
  { preHandler: requireAuth, schema: Schematics.room_log_paramSchema },
  async function (request, reply) {
    //get the param
    const user_id = request.user.uid;
    const room_id = request.params.room_id.trim();
    const log_id = request.params.log_id.trim();

    //validate room
    const roomSnapshot = await db
      .ref('rooms/' + room_id)
      .get();
    const room = {...roomSnapshot.val()};
    //if room's user_id does not match
    if (room.user_id !== user_id) {
      return reply.code(404).send({message: 'Data not found'});
    }

    //get devices id from rdlinks based on the validated room
    const rdlinkSnapshot = await db
      .ref('room_device_links')
      .orderByChild('room_id')
      .equalTo(room_id)
      .get();
    const devices = [];
    rdlinkSnapshot.forEach(function (childSnapshot) {
      const rdlink = {...childSnapshot.val()};
      devices.push(rdlink.device_id);
    });

    //get snapshot based on the log_id
    const snapshot = await db
      .ref('logs/' + user_id + '/' + log_id)
      .get();
    const log = {...snapshot.val()};
    
    //validate log by checking if it's device_id matches with any of the device id found via rdlinks
    if (!devices.includes(log.device_id)) {
      return reply.code(404).send({message: 'Data not found (include)'});
    }

    //return log
    return reply.send({data: log});
  }
);



//get many rdlinks from one specified user's device
fastify.get(
  '/devices/:device_id/room_device_links',
  { preHandler: requireAuth, schema: Schematics.device_paramSchema },
  async function (request, reply) {
    //get the param
    const user_id = request.user.uid;
    const device_id = request.params.device_id.trim();

    //validate device
    //get the device
    const deviceSnapshot = await db
      .ref('devices/' + device_id)
      .get();
    const device = {...deviceSnapshot.val()};

    //validate device
    if (device.user_id !== user_id) {
      return reply.code(404).send({message: 'Data not found'});
    }

    //prepare an empty array that will be returned
    const rdlinks = [];

    //get rdlinks data based on the specified device id
    const snapshot = await db
      .ref('room_device_links/')
      .orderByChild('device_id')
      .equalTo(device_id)
      .get();

    //insert data to array
    snapshot.forEach(function (childSnapshot) {
      rdlinks.push({
        ...childSnapshot.val()
      });
    });

    //return rdlinks
    return reply.send({ data: rdlinks });
  }
);



//get rdlinks from specified user's room
fastify.get(
  '/rooms/:room_id/room_device_links',
  { preHandler: requireAuth, schema: Schematics.room_paramSchema },
  async function (request, reply) {
    //get the param
    const user_id = request.user.uid;
    const room_id = request.params.room_id.trim();

    //validate room
    //get the room
    const roomSnapshot = await db
      .ref('rooms/' + room_id)
      .get();
    const room = {...roomSnapshot.val()};

    //validate room
    if (room.user_id !== user_id) {
      return reply.code(404).send({message: 'Data not found'});
    }

    //prepare an empty array that will be returned
    const rdlinks = [];

    //get rdlinks data based on the specified room id
    const snapshot = await db
      .ref('room_device_links/')
      .orderByChild('room_id')
      .equalTo(room_id)
      .get();

    //insert data to array
    snapshot.forEach((childSnapshot) => {
      rdlinks.push({
        ...childSnapshot.val()
      });
    });

    //return rdlinks
    return reply.send({ data: rdlinks });
  }
);



//create device
fastify.post(
  '/devices',
  { preHandler: requireAuth, schema: Schematics.create_device_bodySchema },
  async function (request, reply) {
    //enforce string content for device_type and state
    if (request.body.device_type !== "door") {
      request.body.device_type = 'window'; //window is the default
    }
    if (request.body.state !== "close") {
      request.body.state = 'open'; //this is the default
    }

    //extract body
    const user_id = request.user.uid;
    const device_id = request.body.device_id.trim();
    const device_name = request.body.device_name;
    const device_type = request.body.device_type;
    const state = request.body.state;
    const x = request.body.x;
    const y = request.body.y;
    

    //query
    await db.ref(`devices/${device_id}`).set({
      device_id: device_id,
      user_id: user_id,
      device_name: device_name,
      device_type: device_type,
      state: state,
      x: x,
      y: y
    });

    return reply.code(201).send({data: {
        device_id: device_id,
        user_id: user_id,
        device_name: device_name,
        device_type: device_type,
        state: state,
        x: x,
        y: y
    }});
  }
);



//create room
fastify.post(
  '/rooms',
  { preHandler: requireAuth, schema: Schematics.create_room_bodySchema },
  async function (request, reply) {
    //extract request
    const user_id = request.user.uid;
    const room_name = request.body.room_name;
    const width = request.body.width;
    const height = request.body.height;
    const x = request.body.x;
    const y = request.body.y;


    //create new room_id
    const new_room_ref = db.ref('rooms').push();
    const new_room_id = new_room_ref.key;

    //query
    await new_room_ref.set({
      room_id: new_room_id,
      user_id: user_id,
      room_name: room_name,
      width: width,
      height: height,
      x: x,
      y: y
    });

    //respond
    return reply.code(201).send({data: {
        room_id: new_room_id,
        user_id: user_id,
        room_name: room_name,
        width: width,
        height: height,
        x: x,
        y: y
    }});
  }
);



//create room device link
fastify.post(
  '/room_device_links',
  { preHandler: requireAuth, schema: Schematics.create_rdlink_bodySchema },
  async function (request, reply) {
    //extract request
    const user_id = request.user.uid;
    const room_id = request.body.room_id.trim();
    const device_id = request.body.device_id.trim();

    //validate room id
    const roomSnapshot = await db.ref('rooms/'+room_id)
      .get();
    const room = {...roomSnapshot.val()};
    if (room.user_id !== user_id) {
      return reply.code(404).send({message:'Data not found'});
    }
    
    //validate device id
    const deviceSnapshot = await db.ref('devices/' + device_id)
      .get();
    const device = {...deviceSnapshot.val()};
    if (device.user_id !== user_id) {
      return reply.code(404).send({message: 'Data not found'});
    }

    //to prevent the creation of duplicate
    //query user's rdlink
    const rdlinkSnapshot = await db.ref('room_device_links')
      .orderByChild('user_id')
      .equalTo(user_id)
      .get();

    //look for any rdlink that have the same room_id and device_id
    const rdlinkArray = [];
    rdlinkSnapshot.forEach(function(rdlink) {
      //insert to array if it matches
      if (rdlink.child('room_id').val() === room_id && rdlink.child('device_id').val() === device_id) {
        rdlinkArray.push({...rdlink.val()});
      }
    });

    //if found
    if (rdlinkArray.length > 0) {
      return reply.code(409).send({message: 'Same room+device combination already existed'});
    }

    //if everything ran normally, create new rdlink
    
    //create new rdlink_id
    const new_rdlink_ref = db.ref('room_device_links').push();
    const new_rdlink_id =  new_rdlink_ref.key;

    //insert rdlink
    await new_rdlink_ref.set({
      rdlink_id: new_rdlink_id,
      user_id: user_id,
      room_id: room_id,
      device_id: device_id
    });

    //respond
    return reply.code(201).send({data: {
      rdlink_id: new_rdlink_id,
      user_id: user_id,
      room_id: room_id,
      device_id: device_id
    }});
  }
);



//create log [not gonna be made]



//update device (updatable: [device_name, device_type, x, y])
fastify.patch(
  '/devices/:device_id',
  {preHandler: requireAuth, schema: Schematics.update_device_bodySchema},
  async function (request, reply) {
    //extract request
    const user_id = request.user.uid;
    const device_id = request.params.device_id.trim();

    //find device
    const deviceRef = db.ref('devices/' + device_id);

    //validate device
    const deviceSnapshot = await deviceRef
      .get();
    const device = {...deviceSnapshot.val()};

    //validate data
    if (device.user_id !== user_id) {
      return reply.code(404).send({message: 'Data not found'});
    }

    //prepare the update payload (updates: [device_name, device_type, state, x, y])
    const updates = {};
    if (request.body.device_name !== undefined) {
      updates.device_name = request.body.device_name.trim();
    }
    if (request.body.device_type !== undefined) {
      //can only be window or door (default: window)
      if (request.body.device_type !== 'door') { //if it's not door, change to window, if its door, proceed
        request.body.device_type = 'window';
      }
      updates.device_type = request.body.device_type;
    }
    if (request.body.state !== undefined) {
      //can only be window or door (default: open)
      if (request.body.state !== 'closed') {
        request.body.state = 'open';
      }
      updates.state = request.body.state;
    }
    if (request.body.x !== undefined) {
      updates.x = request.body.x;
    }
    if (request.body.y !== undefined) {
      updates.y = request.body.y;
    }

    //send payload to firebase via update
    await deviceRef.update(updates);

    //get latest device data
    const newSnapshot = await deviceRef.get();

    //return latest device data
    return reply.send({data: {
      ...newSnapshot.val()
    }})
  }
);



//update room
fastify.patch(
  '/rooms/:room_id',
  {preHandler: requireAuth, schema: Schematics.update_room_bodySchema},
  async function (request, reply) {
    //extract request
    const user_id = request.user.uid;
    const room_id = request.params.room_id.trim();

    //find room
    const roomRef = db.ref('rooms/' + room_id);

    //validate room
    const roomSnapshot = await roomRef
      .get();
    const room = {...roomSnapshot.val()};

    //validate data
    if (room.user_id !== user_id) {
      return reply.code(404).send({message: 'Data not found'});
    }

    //prepare the update payload (updates: [room_name, width, height, x, y])
    const updates = {};
    if (request.body.room_name !== undefined) {
      updates.room_name = request.body.room_name.trim();
    }
    if (request.body.width !== undefined) {
      updates.width = request.body.width;
    }
    if (request.body.height !== undefined) {
      updates.height = request.body.height;
    }
    if (request.body.x !== undefined) {
      updates.x = request.body.x;
    }
    if (request.body.y !== undefined) {
      updates.y = request.body.y;
    }

    //send payload to firebase via update
    await roomRef.update(updates);

    //get latest room data
    const newSnapshot = await roomRef.get();

    //return latest room data
    return reply.send({data: {
      ...newSnapshot.val()
    }})
  }
);





//update room device link
fastify.patch(
  '/room_device_links/:rdlink_id',
  {preHandler: requireAuth, schema: Schematics.device_update_rdlink_bodySchema},
  async function (request, reply) {
    //extract request
    const user_id = request.user.uid;
    const rdlink_id = request.params.rdlink_id.trim();

    //find rdlink
    const rdlinkRef = db.ref('room_device_links/'+rdlink_id);
    
    //validate rdlink
    const snapshot = await rdlinkRef
      .get();
    const currentRdlink = {...snapshot.val()}; //will reflect final rdlink data. used to check if it will be a duplicate

    //validate data
    if (currentRdlink.user_id !== user_id) {
      return reply.code(404).send({message: 'Data not found'});
    }


    //process the update request
    const updates = {};

    //room_id defined
    if (request.body.room_id !== undefined) {
      //room_id got defined by the request
      currentRdlink.room_id = request.body.room_id.trim();
      //validate room
      const roomSnapshot = await db.ref('rooms/' + currentRdlink.room_id)
        .get();
      const room = {...roomSnapshot.val()};
      if (room.user_id !== user_id) {
        return reply.code(404).send({message: 'Data not found'});
      }
      //set the payload
      updates.room_id = currentRdlink.room_id;
    }

    //device_id defined
    const deviceArray = [];
    if (request.body.device_id !== undefined) {
      //device_id got defined by the request
      currentRdlink.device_id = request.body.device_id.trim();
      //validate device
      const deviceSnapshot = await db.ref('devices/' + currentRdlink.device_id)
        .get();
      const device = {...deviceSnapshot.val()};
      if (device.user_id !== user_id) {
        return reply.code(404).send({message: 'Data not found'});
      }
      //set the payload
      updates.device_id = request.body.device_id;
    }

    //to prevent any duplication from created
    //query all the rdlinks from user
    const rdlinkSnapshot = await db.ref('room_device_links')
      .orderByChild('user_id')
      .equalTo(user_id, 'user_id')
      .get();

    //look for any rdlink that have the same room_id and device_id
    const rdlinkArray = [];
    rdlinkSnapshot.forEach(function(rdlink) {
      //insert to array if it matches
      if (rdlink.child('room_id').val() === currentRdlink.room_id && rdlink.child('device_id').val() === currentRdlink.device_id) {
        rdlinkArray.push({...rdlink.val()});
      }
    });

    //if twin is found
    if (rdlinkArray.length > 0) {
      return reply.code(409).send({message: 'Same room+device combination already existed'});
    }

    //send payload to firebase via update
    await rdlinkRef.update(updates);

    //get latest rdlink data
    const newSnapshot = await rdlinkRef.get();

    //return latest rdlink data
    return reply.send({data: {
      ...newSnapshot.val()
    }});
  }
);





//Register an ownerless active device
fastify.patch(
  '/register/device/:device_id',
  {preHandler: requireAuth, schema: Schematics.device_paramSchema},
  async function(request, reply) {
    //extract request
    const user_id = request.user.uid;
    const device_id = request.params.device_id;

    //find device
    const deviceRef = db.ref('/devices/' + device_id);

    //get data
    const deviceSnapshot = await deviceRef.get();
    const device = {...deviceSnapshot.val()};

    //validate data
    if (device.user_id !== "ownerless") {
      return reply.code(404).send({message: 'Data not found'});
    }

    //prepare the update payload (updates: [device_name, device_type, state, x, y])
    const updates = {};
    if (request.body.device_name !== undefined) {
      updates.device_name = request.body.device_name.trim();
    }
    if (request.body.device_type !== undefined) {
      //can only be window or door (default: window)
      if (request.body.device_type !== 'door') { //if it's not door, change to window, if its door, proceed
        request.body.device_type = 'window';
      }
      updates.device_type = request.body.device_type;
    }
    if (request.body.state !== undefined) {
      //can only be window or door (default: open)
      if (request.body.state !== 'closed') {
        request.body.state = 'open';
      }
      updates.state = request.body.state;
    }
    if (request.body.x !== undefined) {
      updates.x = request.body.x;
    }
    if (request.body.y !== undefined) {
      updates.y = request.body.y;
    }

    //update ownership
    updates.user_id = user_id;

    //send payload to firebase via update
    await deviceRef.update(updates);

    //get latest device data
    const newSnapshot = await deviceRef.get();

    //return latest device data
    return reply.send({data: {
      ...newSnapshot.val()
    }})
  }
);





//Remove an owned device
fastify.patch(
  '/remove/device/:device_id',
  {preHandler: requireAuth, schema: Schematics.device_paramSchema},
  async function(request, reply) {
    //extract request
    const user_id = request.user.uid;
    const device_id = request.params.device_id;

    //find device
    const deviceRef = db.ref('/devices/' + device_id);

    //get data
    const deviceSnapshot = await deviceRef.get();
    const device = {...deviceSnapshot.val()};

    //validate data
    if (device.user_id !== user_id) {
      return reply.code(404).send({message: 'Data not found'});
    }

    //prepare the update payload (updates: [device_name, device_type, state, x, y])
    const updates = {};
    updates.device_name = "new device";
    updates.device_type = 'window';
    updates.state = 'open';
    updates.x = 0;
    updates.y = 0;

    //remove ownership
    updates.user_id = 'ownerless';

    //send payload to firebase via update
    await deviceRef.update(updates);

    //get latest device data
    const newSnapshot = await deviceRef.get();

    //return latest device data
    return reply.send({data: {
      ...newSnapshot.val()
    }})
  }
);





//delete device
fastify.delete(
  '/devices/:device_id',
  {preHandler: requireAuth, schema: Schematics.device_paramSchema},
  async function (request, reply) {
    //extract request
    const user_id = request.user.uid;
    const device_id = request.params.device_id.trim();

    //validate device
    const deviceRef = db.ref('devices/' + device_id);
    const snapshot = await deviceRef.get();
    const device = {...snapshot.val()};
    
    //validate data
    if (device.user_id !== user_id) {
      return reply.code(404).send({message: 'Data not found'});
    }

    //delete firebase data
    deviceRef.remove();

    return reply.send({data: {
      message: `Device (id: ${device.device_id}) deleted`,
      device_id: device.device_id
    }});
  }
);





//delete room
fastify.delete(
  '/rooms/:room_id',
  {preHandler: requireAuth, schema: Schematics.room_paramSchema},
  async function (request, reply) {
    //extract request
    const user_id = request.user.uid;
    const room_id = request.params.room_id.trim();

    //validate room
    const roomRef = db.ref('rooms/' + room_id);
    const snapshot = await roomRef.get();
    const room = {...snapshot.val()};
    
    //validate data
    if (room.user_id !== user_id) {
      return reply.code(404).send({message: 'Data not found'});
    }

    //delete firebase data
    roomRef.remove();

    return reply.send({data: {
      message: `Room (id: ${room.room_id}) deleted`,
      room_id: room.room_id
    }});
  }
);





//delete log
fastify.delete(
  '/logs/:log_id',
  {preHandler: requireAuth, schema: Schematics.log_paramSchema},
  async function (request, reply) {
    //extract request
    const user_id = request.user.uid;
    const log_id = request.params.log_id.trim();

    //validate log
    const logRef = db.ref('logs/' + log_id);
    const snapshot = await logRef.get();
    const log = {...snapshot.val()};
    
    //validate data
    if (log.user_id !== user_id) {
      return reply.code(404).send({message: 'Data not found'});
    }

    //delete firebase data
    logRef.remove();

    return reply.send({data: {
      message: `Log (id: ${log.log_id}) deleted`,
      log_id: log.log_id
    }});
  }
);





//delete room device link
fastify.delete(
  '/room_device_links/:rdlink_id',
  {preHandler: requireAuth, schema: Schematics.rdlink_paramSchema},
  async function (request, reply) {
    //extract request
    const user_id = request.user.uid;
    const rdlink_id = request.params.rdlink_id.trim();

    //validate rdlink
    const rdlinkRef = db.ref('room_device_links/' + rdlink_id);
    const snapshot = await rdlinkRef.get();
    const rdlink = {...snapshot.val()};
    
    //validate data
    if (rdlink.user_id !== user_id) {
      return reply.code(404).send({message: 'Data not found'});
    }

    //delete firebase data
    rdlinkRef.remove();

    return reply.send({data: {
      message: `Room device link (id: ${rdlink.rdlink_id}) deleted`,
      rdlink_id: rdlink.rdlink_id
    }});
  }
);





/*========================================== Live data ===========================================*/

//Device state
fastify.get(
  '/events/devices/:device_id',
  {preHandler: requireAuth, schema: Schematics.device_paramSchema},
  async function (request, reply) {
    //extract data
    const user_id = request.user.uid;
    const device_id = request.params.device_id;

    //check if it's valid/owned by user
    const deviceRef = db.ref('devices/' + device_id);
    const snapshot = await deviceRef.get();
    const snapshotVal = {...snapshot.val()};
    if (snapshotVal.user_id !== user_id) {
      //there is no device under that id that is owned by the user
      return reply.code(404).send({message: 'There is no device under that id that is owned by the user'});
    }

    //opens a http connection
    reply.raw.writeHead(200, {
      'Access-Control-Allow-Origin': '*',
      'Access-Control-Allow-Credentials': 'true',
      'Content-Type': 'text/event-stream',
      'Cache-Control': 'no-cache',
      'Connection': 'keep-alive'
    });
    
    //create a callback (will be used later to detach firebase value listener)
    const callbackFunction = function (dataSnapshot) {
      //check if dataSnapshot is still owned by user
      const value = dataSnapshot.val();
      if (value.user_id !== user_id) {
        //stops the function
        return;
      }
      //otherwise, write a "server sent event" payload
      //sse is a website thing where instead of "browser sends request, server sent reply", they "connection is open via keep-alive, server one sidedly sent data"
      //sse format: "data: <payload>\n\n", the double newline is there to tell browser that is all the data (what i belief is an eof flag)
      reply.raw.write(`data: ${JSON.stringify({'device_id': value.device_id, 'state': value.state})}\n\n`);
    };

    //add an event listener to firebase value change event
    deviceRef.on('value', callbackFunction);

    //close the connection once browser no longer listens to this connection
    request.raw.on('close', function() {
      //remove the firebase value event listener
      deviceRef.off('value', callbackFunction);
    });

    return reply;

  }
);





//ListenLogUpdate: get 50 most recent logs from user
fastify.get(
  '/events/logs',
  {preHandler: requireAuth},
  async function (request, reply) {
    //extract data
    const user_id = request.user.uid;

    //check if owner have logs
    const logRef = db
      .ref('logs/' + user_id)
      .orderByKey()
      .limitToLast(50)
      ;
    const snapshot = await logRef
      .get();

    //opens a http connection
    reply.raw.writeHead(200, {
      'Access-Control-Allow-Origin': '*',
      'Access-Control-Allow-Credentials': 'true',
      'Content-Type': 'text/event-stream',
      'Cache-Control': 'no-cache',
      'Connection': 'keep-alive'
    });
    
    //create a callback (will be used later to detach firebase value listener)
    const callbackFunction = function (dataSnapshot) {
      //check if dataSnapshot is still owned by user
      const logValue = dataSnapshot.val();
      //write a "server sent event" payload
      reply.raw.write(`data: ${JSON.stringify(logValue)}\n\n`);
    };

    //add an event listener to firebase add log insert event or whenever the a log gets added
    logRef.on('child_added', callbackFunction);

    //close the connection once browser no longer listens to this connection
    request.raw.on('close', function() {
      //remove the firebase value event listener
      logRef.off('value', callbackFunction);
    });

    return reply;

  }
);





/*==================================== Authentications Routes ====================================*/


//register (will create an account) (this returns uid, idToken, refreshToken, and expiresIn)
//curl -X POST "http://localhost:3000/auth/register" -H "Content-Type: application/json" -d "{\"email\": \"asdf1@gmail.com\", \"password\": \"Asdf1\"}"
fastify.post(
  '/auth/register',
  { schema: Schematics.email_password_bodySchema },
  async function (request, reply) {
    //extract the body
    const email = request.body.email.toLowerCase().trim();
    const password = request.body.password;

    try {
      //register email with password
      const result = await registerUser(email, password);

      //returns the result
      return reply.code(201).send({data: {
        uid: result.localId,
        idToken: result.idToken,
        refreshToken: result.refreshToken,
        expiresIn: result.expiresIn
      }});
    }
    catch (error) {
      if (error.firebaseCode === 'EMAIL_EXISTS') {
        return reply.code(409).send({
          message: 'An account with this email already exists'
        });
      }

      const [firebaseCode, firebaseMessage] = error.firebaseCode.split(':');
      if (firebaseCode.trim() === 'WEAK_PASSWORD') {
        return reply.code(400).send({
          message: firebaseMessage.trim()
        });
      }

      request.log.error(error);
      return reply.code(502).send({
        message: 'Could not create account'
      });
    }
  }
);



//login (this returns {uid, idToken, refreshToken, and expiresIn} without creating account)
//curl -X POST "http://localhost:3000/auth/login" -H "Content-Type: application/json" -d "{\"email\": \"asdf1@gmail.com\", \"password\": \"Asdfasdf1\"}"
fastify.post(
  '/auth/login',
  { schema: Schematics.email_password_bodySchema },
  async function (request, reply) {
    //extract body
    const email = request.body.email;
    const password = request.body.password;

    try {
      //login with email and password
      const result = await loginUser(email, password);

      //return the result
      return reply.send({data: {
        uid: result.localId,
        idToken: result.idToken,
        refreshToken: result.refreshToken,
        expiresIn: result.expiresIn
      }});
    }
    catch (error) {
      const firebaseCode = error.firebaseCode;

      if (
        firebaseCode === 'EMAIL_NOT_FOUND' ||
        firebaseCode === 'INVALID_PASSWORD' ||
        firebaseCode === 'INVALID_LOGIN_CREDENTIALS'
      ) {
        return reply.code(401).send({
          message: 'Invalid email or password'
        });
      }

      if (firebaseCode === 'USER_DISABLED') {
        return reply.code(403).send({
          message: 'This account has been disabled'
        });
      }

      request.log.error(error);
      return reply.code(502).send({
        message: 'Could not sign in'
      });
    }
  }
);





/*================================== Setting up Port and Server ==================================*/
//import { backend } from './BackendServerApi.js'; //testing asdf
//setup ports and connection
try {
  //listens to a port (3000) in a local host (127.0.0.1)
  await fastify.listen(
    {
      port: 3000,
      host: '127.0.0.1'
    }
  );

  //start mqtt (placed at this "try-catch" so that if fastify failed, startMqtt won't fire)
  StartMqtt(); //and also to catch error
  //StartMqtt() will attach a listener that will update firebase based on mqtt's messages
  
  //testing asdf
  //const result = await backend.Login('dummy@secure.entry.com', 'admin123');
  //console.log(await backend.PatchDevice('device2', {device_name: 'window_outside_entrance_1'}));
  
}

//process the error
catch (error) {
  fastify.log.error(error);
  process.exit(1);
}






































