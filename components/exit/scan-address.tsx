// Camera QR scanner for the exit check: point the phone at any wallet's QR code
// (a plain address or a solana: payment link) to check that wallet.
import React, { useState } from 'react'
import { Modal, StyleSheet, View } from 'react-native'
import { Button, Text } from 'react-native-paper'
import { CameraView, useCameraPermissions } from 'expo-camera'
import { PublicKey } from '@solana/web3.js'

/** Pulls a Solana address out of a scanned QR payload, or returns null. */
export function addressFromQr(data: string): string | null {
  const raw = data
    .trim()
    .replace(/^solana:/i, '')
    .split(/[?&#/]/)[0]
  try {
    return new PublicKey(raw).toBase58()
  } catch {
    return null
  }
}

export function ScanAddress({ onAddress }: { onAddress: (address: string) => void }) {
  const [open, setOpen] = useState(false)
  const [note, setNote] = useState<string | null>(null)
  const [permission, requestPermission] = useCameraPermissions()

  const start = async () => {
    setNote(null)
    const p = permission?.granted ? permission : await requestPermission()
    if (!p.granted) {
      setNote('Camera permission is needed to scan a wallet QR code.')
      return
    }
    setOpen(true)
  }

  return (
    <>
      <Button mode="outlined" icon="qrcode-scan" onPress={() => void start()}>
        Scan a wallet QR code
      </Button>
      {note && <Text style={{ color: '#b3261e' }}>{note}</Text>}
      <Modal visible={open} animationType="slide" onRequestClose={() => setOpen(false)}>
        <View style={styles.fill}>
          <CameraView
            style={styles.fill}
            facing="back"
            barcodeScannerSettings={{ barcodeTypes: ['qr'] }}
            onBarcodeScanned={({ data }) => {
              const a = addressFromQr(data)
              if (a) {
                setOpen(false)
                onAddress(a)
              } else setNote('That QR code is not a Solana address.')
            }}
          />
          <View style={styles.bar}>
            <Text style={styles.hint}>Point the camera at a Solana wallet QR code</Text>
            {note && <Text style={styles.hint}>{note}</Text>}
            <Button mode="contained" onPress={() => setOpen(false)}>
              Cancel
            </Button>
          </View>
        </View>
      </Modal>
    </>
  )
}

const styles = StyleSheet.create({
  fill: { flex: 1, backgroundColor: '#000' },
  bar: { position: 'absolute', left: 0, right: 0, bottom: 0, padding: 24, gap: 12, backgroundColor: 'rgba(0,0,0,0.6)' },
  hint: { color: '#fff', textAlign: 'center' },
})
