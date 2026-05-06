const axios = require('axios');

async function test() {
    try {
        console.log('Sending login request for jane@example.com...');
        const res = await axios.post('http://localhost:5000/api/users/login', {
            email: 'jane@example.com',
            password: 'password123'
        });
        console.log('SUCCESS:', res.data);
    } catch (err) {
        if (err.response) {
            console.log('FAILED WITH STATUS:', err.response.status);
            console.log('DATA:', err.response.data);
        } else {
            console.log('ERROR:', err.message);
        }
    }
}

test();
