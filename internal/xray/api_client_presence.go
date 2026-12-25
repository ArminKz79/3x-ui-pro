package xray

import (
	"context"
	"errors"
	"strings"

	"github.com/google/uuid"
	"github.com/xtls/xray-core/app/proxyman/command"
	"github.com/xtls/xray-core/common/protocol"
	"github.com/xtls/xray-core/proxy/vless"
	"google.golang.org/grpc/codes"
	"google.golang.org/grpc/status"
)

// HasInboundUser reads the running core, including inbounds no longer in the panel DB.
func (x *XrayAPI) HasInboundUser(ctx context.Context, email string) (bool, error) {
	return x.visitInboundUsers(ctx, email, func(_ string, users []*protocol.User) bool {
		for _, user := range users {
			if user.GetEmail() != "" {
				return true
			}
		}
		return false
	})
}

// RemoveBoundVLESSUsers removes only live VLESS users matching both parts of the bound credential.
// The caller serializes Xray writes and supplies a fresh desired-state check before the first removal.
func (x *XrayAPI) RemoveBoundVLESSUsers(ctx context.Context, email, id string, requireDetached func() error) error {
	bound, err := uuid.Parse(id)
	if err != nil || bound == uuid.Nil {
		return nil
	}
	credential := bound.String()
	type liveUser struct{ tag, email string }
	var matches []liveUser
	unknown, err := x.visitInboundUsers(ctx, email, func(tag string, users []*protocol.User) bool {
		if len(users) == 0 || users[0].GetEmail() == "" {
			return false
		}
		if len(users) != 1 || users[0].GetAccount() == nil {
			return true
		}
		account, err := users[0].GetAccount().GetInstance()
		if err != nil {
			return true
		}
		if v, ok := account.(*vless.Account); ok && strings.EqualFold(v.GetId(), credential) {
			matches = append(matches, liveUser{tag, users[0].GetEmail()})
		}
		return false
	})
	if err != nil {
		return err
	}
	if unknown {
		return errors.New("cannot verify the live credential type for bound removal")
	}
	// Check desired and legacy memberships even if the live inventory found no match.
	if err := requireDetached(); err != nil {
		return err
	}
	for _, match := range matches {
		// Remove exactly what the core holds, logical or runtime identity.
		if err := x.removeExactUser(ctx, match.tag, match.email); err != nil {
			return err
		}
	}
	return nil
}

func (x *XrayAPI) visitInboundUsers(ctx context.Context, email string, visit func(string, []*protocol.User) bool) (bool, error) {
	if x.HandlerServiceClient == nil || email == "" {
		return false, errors.New("cannot verify Xray user presence")
	}
	client := *x.HandlerServiceClient
	list, err := client.ListInbounds(ctx, &command.ListInboundsRequest{IsOnlyTags: true})
	if err != nil {
		return false, err
	}
	for _, inbound := range list.GetInbounds() {
		stopped, err := visitUserIdentities(ctx, client, inbound.GetTag(), email, visit)
		if err != nil {
			// Xray reports this capability result only after it finds the live handler.
			if st := status.Convert(err); st.Code() == codes.Unknown && st.Message() == "app/proxyman/command: proxy is not a UserManager" {
				continue
			}
			return false, err
		}
		if stopped {
			return true, nil
		}
	}
	return false, ctx.Err()
}

// visitUserIdentities visits every identity one handler may hold for a logical
// client: the logical email and the per-inbound runtime email.
func visitUserIdentities(ctx context.Context, client command.HandlerServiceClient, tag, email string, visit func(string, []*protocol.User) bool) (bool, error) {
	lookup := func(name string) (bool, error) {
		users, err := client.GetInboundUsers(ctx, &command.GetInboundUserRequest{Tag: tag, Email: name})
		if err != nil {
			return false, err
		}
		return visit(tag, users.GetUsers()), nil
	}
	stopped, err := lookup(email)
	if err != nil || stopped || RuntimeEmailMatcher == nil {
		return stopped, err
	}
	if mapped := runtimeEmail(tag, email); mapped != email {
		return lookup(mapped)
	}
	// The tag may no longer be in the panel DB, so match the live users instead.
	all, err := client.GetInboundUsers(ctx, &command.GetInboundUserRequest{Tag: tag})
	if err != nil {
		return false, err
	}
	for _, user := range all.GetUsers() {
		if user.GetEmail() != email && RuntimeEmailMatcher(user.GetEmail(), email) && visit(tag, []*protocol.User{user}) {
			return true, nil
		}
	}
	return false, nil
}
