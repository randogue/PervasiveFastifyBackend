//schema (used to instill rules upon the request)


//holder that will be exported
const schemaHolder = {};

//validation rules for anything that uses user_id
schemaHolder.user_paramSchema = {
    params:
    {
        type: 'object',
        required: ['user_id'],
        properties: {
            user_id: {
                type: 'string',
                minLength: 1,
                maxLength: 200,
                pattern: '^[a-zA-Z0-9-_]+$'
            }
        }
    }
}; //pattern: regex



//user->device schema
schemaHolder.device_paramSchema = {
    params: {
        type: 'object',
        required: ['device_id'],
        properties: {
            device_id: {
                type: 'string',
                minLength: 1,
                maxLength: 200,
                pattern: '^[a-zA-Z0-9-_]+$'
            }
        }
    }
};


//user->room schema
schemaHolder.room_paramSchema = {
    params: {
        type: 'object',
        required: ['room_id'],
        properties: {
            room_id: {
                type: 'string',
                minLength: 1,
                maxLength: 200,
                pattern: '^[a-zA-Z0-9-_]+$'
            }
        }
    }
};


//user->log schema
schemaHolder.log_paramSchema = {
    params: {
        type: 'object',
        required: ['log_id'],
        properties: {
            log_id: {
                type: 'string',
                minLength: 1,
                maxLength: 200,
                pattern: '^[a-zA-Z0-9-_]+$'
            }
        }
    }
};


//rule for method that uses the params: ['user_id', 'device_id', 'log_id']
schemaHolder.device_log_paramSchema = {
    params: {
        type: 'object',
        required: ['device_id', 'log_id'],
        properties: {
            device_id: {
                type: 'string',
                minLength: 1,
                maxLength: 200,
                pattern: '^[a-zA-Z0-9-_]+$'
            },
            log_id: {
                type: 'string',
                minLength: 1,
                maxLength: 200,
                pattern: '^[a-zA-Z0-9-_]+$'
            }
        }
    }
};



//rule for method that uses the params: ['user_id', 'room_id', 'log_id']
schemaHolder.room_log_paramSchema = {
    params: {
        type: 'object',
        required: ['room_id', 'log_id'],
        properties: {
            room_id: {
                type: 'string',
                minLength: 1,
                maxLength: 200,
                pattern: '^[a-zA-Z0-9-_]+$'
            },
            log_id: {
                type: 'string',
                minLength: 1,
                maxLength: 200,
                pattern: '^[a-zA-Z0-9-_]+$'
            }
        }
    }
};



//bodySchema for devices
schemaHolder.create_device_bodySchema = {
    body: {
        type: 'object',
        required: ['device_id', 'device_name', 'device_type', 'state', 'x', 'y'],
        additionalProperties: false,
        properties: {
            device_id: {
                type: 'string',
                minLength: 1,
                maxLength: 200,
                pattern: '^[a-zA-Z0-9-_]+$'
            },
            device_name: {
                type: 'string',
                minLength: 1,
                maxLength: 100,
                pattern: '^[a-zA-Z0-9-_]+$'
            },
            device_type: {
                type: 'string',
                minLength: 1,
                maxLength: 10,
                pattern: '^[a-zA-Z0-9-_]+$'
            },
            state: {
                type: 'string',
                minLength: 1,
                maxLength: 10,
                pattern: '^[a-zA-Z0-9-_]+$'
            },
            x: {
                type: 'integer'
            },
            y: {
                type: 'integer'
            }
        }
    }
};



//create_room_bodySchema
schemaHolder.create_room_bodySchema = {
    body: {
        type: 'object',
        required: ['room_id', 'room_name', 'height', 'width', 'x', 'y'],
        additionalProperties: false,
        properties: {
            room_id: {
                type: 'string',
                minLength: 1,
                maxLength: 200,
                pattern: '^[a-zA-Z0-9-_]+$'
            },
            room_name: {
                type: 'string',
                minLength: 1,
                maxLength: 100,
                pattern: '^[a-zA-Z0-9-_]+$'
            },
            width: {
                type: 'integer',
                minimum: 0
            },
            height: {
                type: 'integer',
                minimum: 0
            },
            x: {
                type: 'integer'
            },
            y: {
                type: 'integer'
            }
        }
    }
};



schemaHolder.create_rdlink_bodySchema = {
    body: {
        type: 'object',
        required: ['room_id', 'device_id'],
        additionalProperties: false,
        properties: {
            room_id: {
                type: 'string',
                maxLength: 200,
                minLength: 1,
                pattern: '^[a-zA-Z0-9-_]+$'
            },
            device_id: {
                type: 'string',
                maxLength: 200,
                minLength: 1,
                pattern: '^[a-zA-Z0-9-_]+$'
            }
        }
    }
};



schemaHolder.update_device_bodySchema = {
    params: {
        type: 'object',
        required: ['device_id'],
        properties: {
            device_id: {
                type: 'string',
                maxLength: 200,
                minLength: 1,
                pattern: '^[a-zA-Z0-9-_]+$'
            }
        }
    },
    body: {
        type: 'object',
        properties: {
            device_name: {
                type: 'string',
                minLength: 1,
                maxLength: 100,
                pattern: '^[a-zA-Z0-9-_]+$'
            },
            device_type: {
                type: 'string',
                minLength: 1,
                maxLength: 10,
                pattern: '^[a-zA-Z0-9-_]+$'
            },
            state: {
                type: 'string',
                minLength: 1,
                maxLength: 10,
                pattern: '^[a-zA-Z0-9-_]+$'
            },
            x: {
                type: 'integer'
            },
            y: {
                type: 'integer'
            }
        }
    }
};



schemaHolder.update_room_bodySchema = {
    params: {
        type: 'object',
        required: ['room_id'],
        properties: {
            room_id: {
                type: 'string',
                maxLength: 200,
                minLength: 1,
                pattern: '^[a-zA-Z0-9-_]+$'
            }
        }
    },
    body: {
        type: 'object',
        properties: {
            room_name: {
                type: 'string',
                minLength: 1,
                maxLength: 100,
                pattern: '^[a-zA-Z0-9-_]+$'
            },
            width: {
                type: 'integer',
                minimum: 0
            },
            height: {
                type: 'integer',
                minimum: 0
            },
            x: {
                type: 'integer'
            },
            y: {
                type: 'integer'
            }
        }
    }
};



schemaHolder.update_rdlink_bodySchema = {
    params: {
        type: 'object',
        required: ['rdlink_id'],
        properties: {
            rdlink_id: {
                type: 'string',
                maxLength: 400,
                minLength: 1,
                pattern: '^[a-zA-Z0-9-_]+$'
            }
        }
    },
    body: {
        type: 'object',
        properties: {
            room_id: {
                type: 'string',
                minLength: 1,
                maxLength: 200,
                pattern: '^[a-zA-Z0-9-_]+$'
            },
            device_id: {
                type: 'string',
                minLength: 1,
                maxLength: 200,
                pattern: '^[a-zA-Z0-9-_]+$'
            }
        }
    }
};



schemaHolder.rdlink_paramSchema = {
    params: {
        type: 'object',
        required: ['rdlink_id'],
        properties: {
            rdlink_id: {
                type: 'string',
                maxLength: 400,
                minLength: 1,
                pattern: '^[a-zA-Z0-9-_]+$'
            }
        }
    }
};



schemaHolder.email_password_bodySchema = {
    body: {
        type: 'object',
        required: ['email', 'password'],
        additionalProperties: false,
        properties: {
            email: {
                type: 'string',
                format: 'email',
                maxLength: 254
            },
            password: {
                type: 'string',
                minLength: 1,
                maxLength: 128
            }
        }
    }
};








export const Schematics = schemaHolder;







































