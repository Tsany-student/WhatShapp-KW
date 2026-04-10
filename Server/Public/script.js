// 1. INISIALISASI PEER (Laptop lu bakal dapet ID otomatis)
const peer = new Peer(); 

let myId = "";
let myName = localStorage.getItem("myName") || prompt("Siapa Nama Lu?") || "User-" + Math.floor(Math.random()*100);
localStorage.setItem("myName", myName);

// 2. DAPETIN KODE LU
peer.on('open', (id) => {
    myId = id;
    document.getElementById("my-display-code").innerText = myId;
    document.getElementById("my-name").innerText = myName;
    console.log('ID Lu buat dikasih ke temen: ' + id);
});

// 3. LISTENER NOTIFIKASI & CHAT (Kalo ada temen add/chat lu)
peer.on('connection', (conn) => {
    conn.on('data', (data) => {
        if (data.type === "ADD_FRIEND") {
            alert(`🔔 NOTIF: Si ${data.fromName} baru aja nge-add kode lu!`);
            
            // Simpan temen ke list secara otomatis
            addFriendToLocal(data.fromName, data.fromId);
        }
        if (data.type === "CHAT") {
            // Logika munculin chat dari temen bisa taro di sini
            alert(`Pesan dari ${data.fromName}: ${data.msg}`);
        }
    });
});

// 4. FUNGSI ADD TEMEN (JARAK JAUH)
function addFriend() {
    const targetId = prompt("Masukkan KODE angka/huruf temen lu:");
    if (!targetId || targetId === myId) return;

    // Coba hubungi laptop temen
    const conn = peer.connect(targetId);
    
    conn.on('open', () => {
        // Kirim data profil lu ke dia (Notifikasi)
        conn.send({
            type: "ADD_FRIEND",
            fromName: myName,
            fromId: myId
        });

        // Simpan data dia di laptop lu
        addFriendToLocal("Temen Baru", targetId);
        alert("Berhasil add! Temen lu dapet notif sekarang.");
    });

    conn.on('error', (err) => {
        alert("Kode salah atau temen lu lagi offline!");
    });
}

// 5. SIMPAN KE LOCAL STORAGE
function addFriendToLocal(name, id) {
    let friends = JSON.parse(localStorage.getItem("myFriends")) || [];
    if (!friends.find(f => f.code === id)) {
        friends.push({
            name: name,
            code: id,
            pfp: `https://i.pravatar.cc/150?u=${id}`
        });
        localStorage.setItem("myFriends", JSON.stringify(friends));
        renderContacts();
    }
}

function renderContacts() {
    const list = document.getElementById("contact-list");
    const friends = JSON.parse(localStorage.getItem("myFriends")) || [];
    list.innerHTML = "";
    friends.forEach(f => {
        const div = document.createElement("div");
        div.className = "contact-item";
        div.innerHTML = `<b>${f.name}</b><br><small>${f.code}</small>`;
        list.appendChild(div);
    });
}

renderContacts();