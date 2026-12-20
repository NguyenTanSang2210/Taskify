package com.taskify.service.push;

import org.junit.jupiter.api.Test;

import javax.crypto.Cipher;
import javax.crypto.KeyAgreement;
import javax.crypto.spec.GCMParameterSpec;
import javax.crypto.spec.SecretKeySpec;
import java.nio.ByteBuffer;
import java.nio.charset.StandardCharsets;
import java.security.KeyFactory;
import java.security.KeyPair;
import java.security.Signature;
import java.security.interfaces.ECPrivateKey;
import java.security.interfaces.ECPublicKey;
import java.util.Arrays;

import static org.junit.jupiter.api.Assertions.assertArrayEquals;
import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertTrue;

/** P5-C1 — mã hóa Web Push: khớp ví dụ trong RFC 8291 (phụ lục A), giải mã ngược được, chữ ký VAPID kiểm được. */
class PushCryptoTest {

    @Test
    void matchesRfc8291AppendixA() throws Exception {
        byte[] plaintext = PushCrypto.fromB64("V2hlbiBJIGdyb3cgdXAsIEkgd2FudCB0byBiZSBhIHdhdGVybWVsb24");
        byte[] asPrivate = PushCrypto.fromB64("yfWPiYE-n46HLnH0KqZOF1fJJU3MYrct3AELtAQ-oRw");
        byte[] asPublic = PushCrypto.fromB64("BP4z9KsN6nGRTbVYI_c7VJSPQTBtkgcy27mlmlMoZIIgDll6e3vCYLocInmYWAmS6TlzAC8wEqKK6PBru3jl7A8");
        byte[] uaPublic = PushCrypto.fromB64("BCVxsr7N_eNgVRqvHtD0zTZsEc6-VV-JvLexhqUzORcxaOzi6-AYWXvTBHm4bjyPjs7Vd8pZGH6SRpkNtoIAiw4");
        byte[] salt = PushCrypto.fromB64("DGv6ra1nlYgDCS1FRnbzlw");
        byte[] auth = PushCrypto.fromB64("BTBZMqHH6r4Tts7J_aSIgg");
        KeyPair ephemeral = new KeyPair(PushCrypto.publicKey(asPublic), PushCrypto.privateKey(asPrivate));

        byte[] body = PushCrypto.encrypt(plaintext, uaPublic, auth, ephemeral, salt);
        assertEquals("DGv6ra1nlYgDCS1FRnbzlwAAEABBBP4z9KsN6nGRTbVYI_c7VJSPQTBtkgcy27mlmlMoZIIgDll6e3vCYLocInmYWAmS6TlzAC8wEqKK6PBru3jl7A_"
                + "yl95bQpu6cVPTpK4Mqgkf1CXztLVBSt2Ks3oZwbuwXPXLWyouBWLVWGNWQexSgSxsj_Qulcy4a-fN", PushCrypto.b64(body));
    }

    @Test
    void browserCanDecryptWhatWeSend() throws Exception {
        KeyPair ua = PushCrypto.newKeyPair();
        byte[] uaPublic = PushCrypto.rawPublic((ECPublicKey) ua.getPublic());
        byte[] auth = new byte[16];
        new java.security.SecureRandom().nextBytes(auth);
        byte[] message = "{\"title\":\"Đã có điểm mốc\",\"link\":\"/project-space\"}".getBytes(StandardCharsets.UTF_8);

        byte[] body = PushCrypto.encrypt(message, uaPublic, auth);
        ByteBuffer buf = ByteBuffer.wrap(body);
        byte[] salt = new byte[16];
        buf.get(salt);
        assertEquals(4096, buf.getInt());
        byte[] asPublic = new byte[buf.get()];
        buf.get(asPublic);
        byte[] ciphertext = new byte[buf.remaining()];
        buf.get(ciphertext);

        // phía trình duyệt (RFC 8291 §3.4) suy khóa từ khóa bí mật của mình
        KeyAgreement ka = KeyAgreement.getInstance("ECDH");
        ka.init(ua.getPrivate());
        ka.doPhase(PushCrypto.publicKey(asPublic), true);
        byte[] prkKey = PushCrypto.hmac(auth, ka.generateSecret());
        byte[] ikm = PushCrypto.hmac(prkKey, PushCrypto.concat("WebPush: info\0".getBytes(StandardCharsets.US_ASCII), uaPublic, asPublic, new byte[]{1}));
        byte[] prk = PushCrypto.hmac(salt, ikm);
        byte[] cek = Arrays.copyOf(PushCrypto.hmac(prk, PushCrypto.concat("Content-Encoding: aes128gcm\0".getBytes(StandardCharsets.US_ASCII), new byte[]{1})), 16);
        byte[] nonce = Arrays.copyOf(PushCrypto.hmac(prk, PushCrypto.concat("Content-Encoding: nonce\0".getBytes(StandardCharsets.US_ASCII), new byte[]{1})), 12);
        Cipher gcm = Cipher.getInstance("AES/GCM/NoPadding");
        gcm.init(Cipher.DECRYPT_MODE, new SecretKeySpec(cek, "AES"), new GCMParameterSpec(128, nonce));
        byte[] plain = gcm.doFinal(ciphertext);
        assertEquals(2, plain[plain.length - 1]);
        assertArrayEquals(message, Arrays.copyOf(plain, plain.length - 1));
    }

    @Test
    void vapidJwtIsSignedWithTheServerKey() throws Exception {
        KeyPair vapid = PushCrypto.newKeyPair();
        byte[] pub = PushCrypto.rawPublic((ECPublicKey) vapid.getPublic());
        byte[] priv = PushCrypto.rawPrivate((ECPrivateKey) vapid.getPrivate());
        String header = PushCrypto.vapidAuthorization("https://fcm.googleapis.com", "mailto:admin@taskify.test", pub, priv, 1_900_000_000L);
        assertTrue(header.startsWith("vapid t=") && header.endsWith(", k=" + PushCrypto.b64(pub)));
        String jwt = header.substring("vapid t=".length(), header.indexOf(", k="));
        String[] parts = jwt.split("\\.");
        String claims = new String(PushCrypto.fromB64(parts[1]), StandardCharsets.UTF_8);
        assertTrue(claims.contains("\"aud\":\"https://fcm.googleapis.com\"") && claims.contains("\"exp\":1900000000"));
        Signature v = Signature.getInstance("SHA256withECDSAinP1363Format");
        v.initVerify(KeyFactory.getInstance("EC").generatePublic(new java.security.spec.X509EncodedKeySpec(vapid.getPublic().getEncoded())));
        v.update((parts[0] + "." + parts[1]).getBytes(StandardCharsets.US_ASCII));
        byte[] sig = PushCrypto.fromB64(parts[2]);
        assertEquals(64, sig.length);
        assertTrue(v.verify(sig));
    }
}
