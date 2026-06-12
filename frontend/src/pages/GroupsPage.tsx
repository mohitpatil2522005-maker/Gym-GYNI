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
    return <div className="p-6 text-center text-gray-500">Loading groups...</div>;
  }

  return (
    <div className="space-y-6 pb-24 pt-4">
      <header className="flex justify-between items-center mb-6">
        <div>
          <h1 className="text-2xl font-bold text-gray-900 tracking-tight">Groups</h1>
          <p className="text-sm text-gray-500 mt-1">Discover community groups</p>
        </div>
        <button className="bg-gray-100 text-gray-700 px-4 py-2 rounded-full font-medium text-sm hover:bg-gray-200 transition">
          + Private Group
        </button>
      </header>

      <section className="space-y-4">
        {groups.map((group) => {
          const isMember = user && group.members.includes(user.id);
          return (
            <div key={group._id} className="bg-white rounded-3xl p-5 border border-gray-100 shadow-sm flex items-center justify-between">
              <div>
                <span className="text-xs font-semibold text-blue-600 bg-blue-50 px-2 py-1 rounded-md uppercase tracking-wider">{group.category}</span>
                <h3 className="font-bold text-gray-900 mt-2">{group.name}</h3>
                <p className="text-sm text-gray-500 mt-1">{group.description}</p>
                <div className="flex items-center gap-2 mt-3">
                  <span className="text-xs text-gray-400 font-medium">{group.members.length} members</span>
                </div>
              </div>
              <div>
                {isMember ? (
                  <button disabled className="bg-gray-100 text-gray-400 px-4 py-2 rounded-full font-medium text-sm">
                    Joined
                  </button>
                ) : (
                  <button 
                    onClick={() => handleJoin(group._id)}
                    className="bg-blue-600 text-white px-4 py-2 rounded-full font-medium text-sm hover:bg-blue-700 transition shadow-sm"
                  >
                    + Join
                  </button>
                )}
              </div>
            </div>
          );
        })}

        {groups.length === 0 && (
          <div className="text-center p-8 bg-gray-50 rounded-3xl border border-dashed border-gray-200">
            <p className="text-gray-500">No groups available right now.</p>
          </div>
        )}
      </section>
    </div>
  );
}
