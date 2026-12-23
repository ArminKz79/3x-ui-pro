package model

import (
	"crypto/sha256"
	"encoding/base32"
	"fmt"
	"strings"
	"sync/atomic"
)

// runtimeStatEmailsEnabled turns the per-inbound runtime stat identities on. The
// running panel enables it at startup; tools and tests that never talk to Xray
// keep the logical emails.
var runtimeStatEmailsEnabled atomic.Bool

// EnableRuntimeStatEmails makes Xray see per-inbound stat emails (hmstat_*).
func EnableRuntimeStatEmails() { runtimeStatEmailsEnabled.Store(true) }

// SetRuntimeStatEmailsEnabled switches the stat identities explicitly (tests).
func SetRuntimeStatEmailsEnabled(enabled bool) { runtimeStatEmailsEnabled.Store(enabled) }

// RuntimeStatEmailsEnabled reports whether per-inbound stat emails are active.
func RuntimeStatEmailsEnabled() bool { return runtimeStatEmailsEnabled.Load() }

const ClientInboundStatEmailPrefix = "hmstat"

// ClientInboundStatEmail returns Heimdall's runtime-only Xray stats identity
// for one logical client on one inbound.
//
// The DB/UI/subscription identity remains the logical email. Xray runtime sees
// this generated email so traffic can be attributed per inbound before rolling
// up billable usage to the logical client.
func ClientInboundStatEmail(logicalEmail string, inboundID int) string {
	logicalEmail = strings.ToLower(strings.TrimSpace(logicalEmail))
	if logicalEmail == "" || inboundID <= 0 {
		return ""
	}

	sum := sha256.Sum256([]byte(fmt.Sprintf("%d:%s", inboundID, logicalEmail)))
	encoded := strings.ToLower(base32.StdEncoding.WithPadding(base32.NoPadding).EncodeToString(sum[:]))
	if len(encoded) > 16 {
		encoded = encoded[:16]
	}

	return fmt.Sprintf("%s_%d_%s", ClientInboundStatEmailPrefix, inboundID, encoded)
}

// RuntimeClientEmailForInbound returns the Xray-runtime email for an inbound.
// WireGuard is intentionally kept logical because its peer identity is not a
// regular Xray user email and Phase 1 verified it must not be rewritten.
func RuntimeClientEmailForInbound(inbound *Inbound, logicalEmail string) string {
	if !runtimeStatEmailsEnabled.Load() || inbound == nil || !xrayCountsUsersByEmail(inbound.Protocol) {
		return logicalEmail
	}
	statEmail := ClientInboundStatEmail(logicalEmail, inbound.Id)
	if statEmail == "" {
		return logicalEmail
	}
	return statEmail
}

// xrayCountsUsersByEmail reports whether Xray itself holds the inbound's users and
// counts their traffic by email. Sidecar protocols keep their logical emails.
func xrayCountsUsersByEmail(protocol Protocol) bool {
	switch protocol {
	case WireGuard, MTProto, AmneziaWG, TUIC:
		return false
	}
	return true
}
