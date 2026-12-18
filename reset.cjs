const bcrypt = require('bcryptjs');
const { Client } = require('pg');
async function run(){
const client = new Client({ connectionString: "postgresql://astron:6c266f05f5b3df37a9124882@127.0.0.1:55432/astron_portal" });
await client.connect();
console.log("Connected OK");
const hash = await bcrypt.hash('Suneetha&Astron@4046', 10);
console.log("Hash:", hash);
await client.query("UPDATE \"User\" SET password=$1 WHERE LOWER(email)=LOWER('suneetha.gunishetty@astron.com')", [hash]);
await client.query("UPDATE users SET password=$1 WHERE LOWER(email)=LOWER('suneetha.gunishetty@astron.com')", [hash]).catch(()=>{});
console.log("DONE");
await client.end();
}
run();