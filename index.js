const { Client, LocalAuth } = require('whatsapp-web.js');
const qrcode = require('qrcode-terminal');
const readline = require('readline');
const fs = require('fs');

const rl = readline.createInterface({
    input: process.stdin,
    output: process.stdout
});

const client = new Client({
    authStrategy: new LocalAuth(),
    puppeteer: {
        handleSIGINT: false,
        args: ['--no-sandbox', '--disable-setuid-sandbox'],
        executablePath: '/usr/bin/chromium'
    }
});

console.log('--- WhatsApp Automation Tool ---');

// WhatsApp Login / QR Code
client.on('qr', (qr) => {
    console.log('Scan the QR code below to login:');
    qrcode.generate(qr, { small: true });
});

client.on('ready', () => {
    console.log('\n[!] WhatsApp Successfully Linked!');
    showConfigurationPage();
});

async function showConfigurationPage() {
    console.log('\n--- Configuration Page ---');

    // 1. Target Number Input
    rl.question('[1] Enter Target Number (e.g., 92300xxxxxxx): ', (number) => {
        const chatId = `${number}@c.us`;

        // 2. Message Speed Input
        rl.question('[2] Enter Message Speed (in milliseconds, e.g., 2000): ', (speed) => {
            const delay = parseInt(speed);

            // 3. Message File Input
            rl.question('[3] Enter Message File Path (e.g., messages.txt): ', (filePath) => {
                
                if (!fs.existsSync(filePath)) {
                    console.log("[!] Error: File nahi mili! Dobara koshish karen.");
                    return showConfigurationPage();
                }

                // 4. Prefix Message Input
                rl.question('[4] Enter Prefix Message (Jo sab se pehle jaye): ', async (prefix) => {
                    
                    const fileData = fs.readFileSync(filePath, 'utf-8');
                    const messages = fileData.split('\n').filter(m => m.trim() !== "");

                    console.log('\n[*] Messages bhejne ka process shuru ho raha hai...');

                    // Sab se pehle Prefix message bhejna
                    try {
                        await client.sendMessage(chatId, prefix);
                        console.log(`[+] Prefix Sent: ${prefix}`);

                        // Phir file ke messages bhejna
                        for (let i = 0; i < messages.length; i++) {
                            // Speed/Delay control
                            await new Promise(resolve => setTimeout(resolve, delay));
                            
                            await client.sendMessage(chatId, messages[i]);
                            console.log(`[+] Sent (${i + 1}/${messages.length}): ${messages[i]}`);
                        }

                        console.log('\n[✔] Tamam messages bhej diye gaye hain!');
                    } catch (err) {
                        console.log("[!] Error: Message bhejte waqt masla aya: ", err);
                    }
                });
            });
        });
    });
}

client.initialize();
                      
