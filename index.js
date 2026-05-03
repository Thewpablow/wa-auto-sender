const { Client, LocalAuth } = require('whatsapp-web.js');
const qrcode = require('qrcode-terminal');
const readline = require('readline');
const fs = require('fs');

const rl = readline.createInterface({
    input: process.stdin,
    output: process.stdout
});

// Termux ke liye specific path aur settings
const client = new Client({
    authStrategy: new LocalAuth(),
    puppeteer: {
        handleSIGINT: false,
        // Termux mein Chromium ka default path yehi hota hai
        executablePath: '/data/data/com.termux/files/usr/bin/chromium',
        args: [
            '--no-sandbox',
            '--disable-setuid-sandbox',
            '--disable-dev-shm-usage',
            '--disable-accelerated-2d-canvas',
            '--no-first-run',
            '--no-zygote',
            '--single-process', // Termux ki RAM kam hoti hai isliye ye zaruri hai
            '--disable-gpu'
        ],
    }
});

console.log('\n--- WhatsApp Termux Auto-Sender Tool ---');

// 1. WhatsApp Login (QR Code)
client.on('qr', (qr) => {
    console.log('\n[!] Scan this QR code to login:');
    qrcode.generate(qr, { small: true });
});

client.on('ready', () => {
    console.log('\n[✔] WhatsApp Link Ho Gaya Hai!');
    startConfiguration();
});

async function startConfiguration() {
    console.log('\n--- Tool Settings ---');

    // Requirement 1: Target Number
    rl.question('[?] Target Number (e.g., 923001234567): ', (number) => {
        const chatId = `${number}@c.us`;

        // Requirement 2: Message Speed
        rl.question('[?] Message Speed (milliseconds, e.g., 3000): ', (speed) => {
            const delay = parseInt(speed);

            // Requirement 3: Message File
            rl.question('[?] Message File Path (e.g., messages.txt): ', (filePath) => {
                
                if (!fs.existsSync(filePath)) {
                    console.log("[!] Error: File nahi mili! Sahi path likhen.");
                    return startConfiguration();
                }

                // Requirement 4: Prefix Message
                rl.question('[?] 1st Message (Prefix): ', async (prefix) => {
                    
                    try {
                        const fileData = fs.readFileSync(filePath, 'utf-8');
                        const messages = fileData.split('\n').filter(m => m.trim() !== "");

                        console.log('\n[*] Sending started... Phone ko off na hone den.');

                        // Sab se pehle Prefix message jayega
                        await client.sendMessage(chatId, prefix);
                        console.log(`[+] Prefix Sent: ${prefix}`);

                        // Baaqi file messages loop mein jayenge
                        for (let i = 0; i < messages.length; i++) {
                            await new Promise(res => setTimeout(res, delay));
                            await client.sendMessage(chatId, messages[i]);
                            console.log(`[+] Sent (${i + 1}/${messages.length}): ${messages[i]}`);
                        }

                        console.log('\n[✔] Tamam messages bhej diye gaye hain!');
                        process.exit(0);

                    } catch (err) {
                        console.log("[!] Kuch masla aya: ", err.message);
                    }
                });
            });
        });
    });
}

client.initialize();
