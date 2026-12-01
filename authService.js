import { adminAuth, conf } from "./firebase.js";

const FIREBASE_AUTH_BASE_URL = "https://identitytoolkit.googleapis.com/v1/accounts"; //base url used for firebase auth
const apiKey = conf.apiKey;

//this function will be used in registerUser and loginUser to do a fetch to the designated auth url
async function callFirebaseAuth(endpoint, body) {
    //post method to the firebase auth base url
    const response = await fetch(
        `${FIREBASE_AUTH_BASE_URL}:${endpoint}?key=${apiKey}`,
        {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify(body)
        }
    );

    //get the response and turn it to json
    const data = await response.json();

    //if (post method failed)
    if (!response.ok) {
        const message =
            data.error?.message ?? 'Firebase Authentication request failed';

        const error = new Error(message);
        error.firebaseCode = data.error?.message;
        error.statusCode = response.status;

        throw error;
    }

    return data;
}

//used for registering user
export async function registerUser(email, password) {
    return callFirebaseAuth('signUp', {
        email,
        password,
        returnSecureToken: true
    });
}

//used for logging in
export async function loginUser(email, password) {
    return callFirebaseAuth('signInWithPassword', {
        email,
        password,
        returnSecureToken: true
    });
}


//preHandler for rest methods
export async function requireAuth(request, reply) {
    //get the authorization header (default: empty string)
    const authorization = request.headers.authorization ?? '';
    //split authorization header (' ') into scheme and idToken
    const [scheme, idToken] = authorization.split(' ');

    //if " scheme is not 'Bearer' " or "token does not exist"
    if (scheme !== 'Bearer' || !idToken) {
        return reply.code(401).send({
            message: 'Missing or invalid Authorization header'
        });
    }


    try {
        //use firebase authentication to validate jwt and check if session was revoked
        const decodedToken = await adminAuth.verifyIdToken(idToken, true);

        //set request to contain user, that way each request will contain uid
        request.user = {
            uid: decodedToken.uid,
            email: decodedToken.email ?? null
        };
    }
    catch (error) {
        return reply.code(401).send({
            message: 'Invalid or expired ID token'
        });
    }
}













































