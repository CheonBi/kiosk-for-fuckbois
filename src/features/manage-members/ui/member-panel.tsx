import type { Meeting, Member } from "@/entities/meeting";
import { Avatar, Icon } from "@/shared/ui";
import { useMemberEditor } from "../model/use-member-editor";

export function MemberPanel(props: {
  meeting: Meeting;
  update: (next: Meeting) => void;
  setError: (error: string) => void;
  onMemberAdded: (member: Member) => void;
  onMemberRemoved: (id: string, members: Member[]) => void;
}) {
  const { meeting } = props;
  const {
    memberName,
    setMemberName,
    memberEdit,
    setMemberEdit,
    rename,
    setRename,
    addMember,
    saveName,
    removeMember,
  } = useMemberEditor(props);
  return (
    <section className="panel">
      <div className="panel-heading">
        <div>
          <h2>참여자</h2>
          <p>정산에 포함할 사람을 추가하세요.</p>
        </div>
        <span className="count">{meeting.members.length}명</span>
      </div>
      {meeting.members.length > 0 && (
        <div className="members">
          {meeting.members.map((m, i) => (
            <div key={m.id} className="member">
              <Avatar name={m.name} index={i} />
              {memberEdit === m.id ? (
                <form
                  className="rename-form"
                  onSubmit={(e) => {
                    e.preventDefault();
                    saveName(m.id);
                  }}
                >
                  <input
                    aria-label="이름 수정"
                    value={rename}
                    onChange={(e) => setRename(e.target.value)}
                    maxLength={20}
                    autoFocus
                  />
                  <button type="submit" aria-label="이름 저장">
                    <Icon name="check" />
                  </button>
                  <button type="button" aria-label="수정 취소" onClick={() => setMemberEdit(null)}>
                    <Icon name="close" />
                  </button>
                </form>
              ) : (
                <>
                  <span>{m.name}</span>
                  <button
                    className="icon-btn"
                    aria-label={m.name + " 이름 수정"}
                    onClick={() => {
                      setRename(m.name);
                      setMemberEdit(m.id);
                    }}
                  >
                    <Icon name="edit" />
                  </button>
                  <button
                    className="icon-btn"
                    aria-label={m.name + " 삭제"}
                    onClick={() => removeMember(m.id)}
                  >
                    <Icon name="close" />
                  </button>
                </>
              )}
            </div>
          ))}
        </div>
      )}
      <form className="add-member" onSubmit={addMember}>
        <input
          aria-label="참여자 이름"
          placeholder="이름을 입력하세요"
          maxLength={20}
          value={memberName}
          onChange={(e) => setMemberName(e.target.value)}
        />
        <button className="primary" type="submit" disabled={!memberName.trim()}>
          <Icon name="plus" /> 추가
        </button>
      </form>
    </section>
  );
}
