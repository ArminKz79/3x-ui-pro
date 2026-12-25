package xray

import (
	"context"
	"testing"

	"github.com/xtls/xray-core/app/proxyman/command"
	"github.com/xtls/xray-core/common/protocol"
	"google.golang.org/grpc"
)

type runtimeIdentityInventory struct {
	command.HandlerServiceClient
	held string
}

func (runtimeIdentityInventory) ListInbounds(context.Context, *command.ListInboundsRequest, ...grpc.CallOption) (*command.ListInboundsResponse, error) {
	return &command.ListInboundsResponse{Inbounds: nil}, nil
}

func (f runtimeIdentityInventory) GetInboundUsers(_ context.Context, req *command.GetInboundUserRequest, _ ...grpc.CallOption) (*command.GetInboundUserResponse, error) {
	if req.GetEmail() != "" && req.GetEmail() != f.held {
		return &command.GetInboundUserResponse{}, nil
	}
	return &command.GetInboundUserResponse{Users: []*protocol.User{{Email: f.held}}}, nil
}

func TestVisitUserIdentitiesFindsRuntimeEmail(t *testing.T) {
	previous := RuntimeEmailMatcher
	t.Cleanup(func() { RuntimeEmailMatcher = previous })
	RuntimeEmailMatcher = func(runtime, logical string) bool { return runtime == "stat-"+logical }

	var seen []string
	_, err := visitUserIdentities(t.Context(), runtimeIdentityInventory{held: "stat-a@x"}, "tag", "a@x",
		func(_ string, users []*protocol.User) bool {
			for _, user := range users {
				seen = append(seen, user.GetEmail())
			}
			return false
		})
	if err != nil || len(seen) != 1 || seen[0] != "stat-a@x" {
		t.Fatalf("seen = %v, err = %v", seen, err)
	}
}
