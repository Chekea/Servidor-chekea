// firebaseAdmin.js
const admin = require("firebase-admin");
const { readFile } = require("fs/promises");
const dotenv = require("dotenv");
const { parse } = require("path");

// Initialize dotenv to load environment variables

dotenv.config();

let database;
let storage;
let auth;
let message;

const firebaseConfig = {
  type: process.env.FIREBASE_TYPE,
  project_id: process.env.FIREBASE_PROJECT_ID,
  private_key_id: process.env.FIREBASE_PRIVATE_KEY_ID,
  private_key:
    "-----BEGIN PRIVATE KEY-----\nMIIEvAIBADANBgkqhkiG9w0BAQEFAASCBKYwggSiAgEAAoIBAQDzzMqMDYNyZwO/\n89R1r6O4e9WGeeyshWrDnJBeKeJ9HLhl+PhTpKdAK72karzsduVeIAe/z0eyBOHG\n5/kzSwvc+YBdbaISgaGdMG7PH9UjTEhiyPm+pgnesteJCqgihY0WIz7L6j9Q9ruf\nWqVvAr9mrTswgtOr8ljksS2M3D08NR+VLsy+kXqdfdqrd0LiIsShWXmkZwsR6Oic\niBKWg4saP9bNCFlnFKRuAmwYUwxzNGFFLZcKU9r6Pfp04tal0h1jhpL3EtQ4PNNl\nY2aIrIl512VYHgRMzB+xoLWJ7QWVR2jRp4V+UgwknnJz8M5JyosLFkNTKCx+3eNq\nQT+qQEILAgMBAAECggEAcfLKzHDYehUJ3KKzL5o7FFPUtfiwlOX6w5iepVRARqew\nzAB02GtBvK11Aq7cxEzB4Z9o386avOqpOBVeFQpDbjGzPHesY6fxCI4FjItdTBUw\nU/OJPwFN5aeDM8smUJRJIAqzJA3FMCtSACYW4m7PVMcsvfy3wEsSHzlsh8S8XjGw\nmxay5TJQxP94JShpATI2hZ67ASMxzWTD6IUADIL4sgY2tNUwzrIwqWAVfYk8Yd1Q\nyVXYuJdmUHA6jAB8jjETcg0R090kF666I4EB1Cj/a7ZmIU5r5DywkxRq6V89UAO+\nSznEsBofK0BwTprX2iT7ttMUi790uCqHdWhu3XmSOQKBgQD7FQzkrhqbyX2U1RY3\nSUkWlrSjhqeqZmo6kr+dxFRxZm2vbcjaSUh+9zwDSqWiZ5siiD8V5w6uTGU9EI5C\ndTkRC3zqxcaXrojD94al19kzQDgWFvXWz0aajxS4WXSIwM/73ScFYdHUmZqVZT82\niiQnnOv6whYId/It64jqP4dozQKBgQD4kzoVw6X7cRZnAvqJ5CiJILBhnPTEIM4S\n8eGXURORpEBmg0/L+Sy5IPQZ6U9Kz/QNf46RVL7x3CsA1dvob8RrJp2AxUS3DXpx\n4Q2brp7fJA2QS5/UvpBAsmnoMmqs28/0Wx+t0eC+jlpgS6tLtBN9LnlZ4oxuy/sy\n2bFemkO2NwKBgAjPyFAOPCjTfXDHuavfCo2cZGKIy0GTro63r7ndtgj0y0yo0a+3\neq/aBWUoLX/xmuQvW+ds4HsFe1gVSKjUbFhIyu2CW2HfYjVebn9Lf/fofQ9pZt9P\nDu9Frjh6Czjxa1sve7sYn8CSU3aCwyEq3/Hz8+QtA5DwhLNP3NI7wIjRAoGAPMvd\nkAcrKIVvQkCjQGiSVX+uRCGcZ//SByYr09Oboqp2qdwB/1RxUNIzgcbjgtu7yDVj\njD4a+ZKs3eZwg7gaZU6rhRw6gz8DrKirqGEcMF1kB9/HNsRpCbnZV1ZFawPUJ+LF\nq8DCZDjy98xqF/jyL1LXkVlsmYjAZp6B2C6I0x8CgYAekcpZsFR2o235x0xfMEKP\n4s1wf8dfI2I/NbvXNA9CXHb5oTa2oXZRX8awEDQITy7nc48tRbZm/h64LAHcaA/H\n6ytA/VKmWW/Xk4HV9LGNAECb58DL6v9ihUap8PbO1OXsOEgEedPuLhlqohv8SGv3\n/3ZqkrbKmUEAonxNx3yrcQ==\n-----END PRIVATE KEY-----\n", // Replace escaped newlines
  client_email: process.env.FIREBASE_CLIENT_EMAIL,
  client_id: process.env.FIREBASE_CLIENT_ID,
  auth_uri: process.env.FIREBASE_AUTH_URI,
  token_uri: process.env.FIREBASE_TOKEN_URI,
  auth_provider_x509_cert_url: process.env.FIREBASE_AUTH_PROVIDER_CERT_URL,
  client_x509_cert_url: process.env.FIREBASE_CLIENT_CERT_URL,
  universe_domain: process.env.FIREBASE_UNIVERSE_DOMAIN,
};
async function initializeFirebase() {
  try {
    admin.initializeApp({
      credential: admin.credential.cert(firebaseConfig),
      databaseURL: "https://chekeaapp-f5abe.firebaseio.com",
    });

    database = admin.database();
    storage = admin.storage();
    message = admin.messaging();

    auth = admin.auth(); // <-- Correctly initialize auth here

    return { auth, database, storage, message };
  } catch (error) {
    console.error("Error initializing Firebase:", error);
    throw error; // Rethrow the error to handle it in server.js
  }
}

 { initializeFirebase, database, storage, admin };
