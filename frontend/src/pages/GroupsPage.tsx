import { useEffect, useState } from "react";
import { getGroups, joinGroup } from "../api/groupApi";
import { useAuth } from "../context/AuthContext";

interface Group {
  _id: string;
  name: string;
  description: string;
  category: string;
  members: string[];
}

export function GroupsPage() {
  const { user } = useAuth();
  const [groups, setGroups] = useState<Group[]>([]);
  const [loading, setLoading] = useState(true);

  const fetchGroups = async () => {
    setLoading(true);
    try {
      const res = await getGroups();
      if ((res as any).success) {
        setGroups((res as any).groups);
      }
    } catch (err) {
      console.error("Failed to fetch groups", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchGroups();
  }, []);

  const handleJoin = async (groupId: string) => {
    try {
      await joinGroup(groupId);
      fetchGroups(); // Refresh to get updated member count
    } catch (err) {
      console.error("Failed to join group", err);
    }
  };

  if (loading) {
    return <div className="p-6 text-center text-ink-muted">Loading groups...</div>;
  }

  return (
    <div className="space-y-6 pb-24 pt-4">
      <header className="flex justify-between items-center mb-6">
        <div>
          <h1 className="text-2xl font-black text-ink tracking-tight">Groups</h1>
          <p className="text-sm font-medium text-ink-muted mt-1">Discover community groups</p>
        </div>
        <button className="bg-surface-border/50 text-ink px-4 py-2 rounded-full font-bold text-xs hover:bg-surface-border transition-colors">
          + Private Group
        </button>
      </header>

      <section className="space-y-4">
        {groups.map((group) => {
          const isMember = user && group.members.includes(user.id);
          return (
            <div key={group._id} className="card flex items-center justify-between hover:border-primary/30 transition-colors">
              <div>
                <span className="text-[10px] font-black text-primary bg-primary-light px-2.5 py-1 rounded-md uppercase tracking-widest">{group.category}</span>
                <h3 className="text-lg font-black text-ink mt-3">{group.name}</h3>
                <p className="text-sm font-medium text-ink-muted mt-1">{group.description}</p>
                <div className="flex items-center gap-2 mt-4">
                  <span className="text-xs text-ink-muted font-bold">{group.members.length} members</span>
                </div>
              </div>
              <div>
                {isMember ? (
                  <button disabled className="bg-surface-border/50 text-ink-muted px-5 py-2 rounded-full font-bold text-sm">
                    Joined
                  </button>
                ) : (
                  <button 
                    onClick={() => handleJoin(group._id)}
                    className="bg-primary text-white px-5 py-2 rounded-full font-bold text-sm hover:bg-primary-hover transition-colors shadow-sm"
                  >
                    + Join
                  </button>
                )}
              </div>
            </div>
          );
        })}

        {groups.length === 0 && (
          <div className="text-center p-8 bg-surface rounded-3xl border border-dashed border-surface-border">
            <p className="text-ink-muted">No groups available right now.</p>
          </div>
        )}
      </section>
    </div>
  );
}
