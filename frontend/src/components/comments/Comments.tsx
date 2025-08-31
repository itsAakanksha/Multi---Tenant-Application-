import { useState } from 'react';
import { useQuery, useMutation } from '@apollo/client/react';
import { Messages2, Send2, Calendar } from 'iconsax-react';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Avatar } from '@/components/ui/avatar';
import { GET_COMMENTS_BY_TASK, CREATE_COMMENT } from '@/graphql/queries';
import type { TaskComment } from '@/types';
import type { GetCommentsByTaskResponse, CreateCommentResponse } from '@/types/graphql';

interface CommentsProps {
  taskId: string;
  taskTitle?: string;
}

export function Comments({ taskId, taskTitle }: CommentsProps) {
  const [newComment, setNewComment] = useState({
    content: '',
    authorEmail: '',
  });

  const { data, loading, refetch } = useQuery<GetCommentsByTaskResponse>(GET_COMMENTS_BY_TASK, {
    variables: { taskId },
    skip: !taskId,
  });

  const [createComment, { loading: creating }] = useMutation<CreateCommentResponse>(CREATE_COMMENT, {
    onCompleted: () => {
      setNewComment({ content: '', authorEmail: '' });
      refetch();
    },
  });

  const comments: TaskComment[] = data?.commentsByTask || [];

  const handleCreateComment = async () => {
    if (!newComment.content.trim() || !newComment.authorEmail.trim()) return;
    
    await createComment({
      variables: {
        taskId,
        content: newComment.content,
        authorEmail: newComment.authorEmail,
      },
    });
  };

  const getInitials = (email: string) => {
    const name = email.split('@')[0];
    return name.slice(0, 2).toUpperCase();
  };

  const getRandomColor = (email: string) => {
    const colors = [
      'bg-blue-500', 'bg-green-500', 'bg-purple-500', 'bg-pink-500', 
      'bg-indigo-500', 'bg-red-500', 'bg-yellow-500', 'bg-teal-500'
    ];
    const index = email.length % colors.length;
    return colors[index];
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h3 className="text-lg font-semibold text-gray-900 flex items-center gap-2">
          <Messages2 color="#6b7280" className="h-5 w-5" />
          Comments
          {taskTitle && (
            <span className="text-sm font-normal text-muted-foreground">
              for "{taskTitle}"
            </span>
          )}
        </h3>
        <p className="text-sm text-muted-foreground">
          {comments.length} comment{comments.length !== 1 ? 's' : ''}
        </p>
      </div>

      {/* Add Comment Form */}
      <Card className="p-4">
        <div className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="authorEmail">Your Email</Label>
            <Input
              id="authorEmail"
              type="email"
              value={newComment.authorEmail}
              onChange={(e) => setNewComment({ ...newComment, authorEmail: e.target.value })}
              placeholder="Enter your email"
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="content">Comment</Label>
            <Textarea
              id="content"
              value={newComment.content}
              onChange={(e) => setNewComment({ ...newComment, content: e.target.value })}
              placeholder="Write your comment..."
              rows={3}
            />
          </div>
          <div className="flex justify-end">
            <Button 
              onClick={handleCreateComment}
              disabled={creating || !newComment.content.trim() || !newComment.authorEmail.trim()}
              className="gap-2"
            >
              <Send2 color="#ffffff" className="h-4 w-4" />
              {creating ? 'Posting...' : 'Post Comment'}
            </Button>
          </div>
        </div>
      </Card>

      {/* Comments List */}
      <div className="space-y-4">
        {loading ? (
          <div className="space-y-4">
            {[...Array(3)].map((_, i) => (
              <Card key={i} className="p-4">
                <div className="animate-pulse flex space-x-4">
                  <div className="rounded-full bg-gray-200 h-10 w-10"></div>
                  <div className="flex-1 space-y-2">
                    <div className="h-4 bg-gray-200 rounded w-1/4"></div>
                    <div className="h-4 bg-gray-200 rounded w-3/4"></div>
                    <div className="h-4 bg-gray-200 rounded w-1/2"></div>
                  </div>
                </div>
              </Card>
            ))}
          </div>
        ) : comments.length === 0 ? (
          <Card className="p-8 text-center">
            <div className="w-12 h-12 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-4">
              <Messages2 color="#9ca3af" className="h-6 w-6" />
            </div>
            <h4 className="text-lg font-medium text-gray-900 mb-2">No comments yet</h4>
            <p className="text-muted-foreground">
              Be the first to add a comment to this task.
            </p>
          </Card>
        ) : (
          <div className="space-y-4">
            {comments.map((comment) => (
              <Card key={comment.id} className="p-4">
                <div className="flex space-x-4">
                  <Avatar className={`h-10 w-10 ${getRandomColor(comment.authorEmail)} flex items-center justify-center text-white font-medium`}>
                    {getInitials(comment.authorEmail)}
                  </Avatar>
                  <div className="flex-1 space-y-2">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        <span className="font-medium text-gray-900">
                          {comment.authorEmail}
                        </span>
                      </div>
                      <div className="flex items-center gap-1 text-xs text-muted-foreground">
                        <Calendar color="#6b7280" className="h-3 w-3" />
                        {new Date(comment.timestamp).toLocaleDateString()} {new Date(comment.timestamp).toLocaleTimeString()}
                      </div>
                    </div>
                    <p className="text-gray-700 leading-relaxed">
                      {comment.content}
                    </p>
                  </div>
                </div>
              </Card>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

interface TaskCommentsViewProps {
  orgSlug: string;
}

export function TaskCommentsView({ orgSlug }: TaskCommentsViewProps) {
  return (
    <div className="p-6 space-y-6">
      <div>
        <h1 className="text-3xl font-bold text-gray-900">Task Comments</h1>
        <p className="text-muted-foreground">
          View and manage comments across all tasks in your organization
        </p>
      </div>

      <Card className="p-8 text-center">
        <div className="w-16 h-16 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-4">
          <Messages2 color="#9ca3af" className="h-8 w-8" />
        </div>
        <h3 className="text-lg font-semibold text-gray-900 mb-2">Comments View</h3>
        <p className="text-muted-foreground mb-4">
          Select a specific task to view and manage its comments, or this view can be enhanced to show all recent comments across the organization.
        </p>
        <p className="text-sm text-muted-foreground">
          Comments are currently integrated within the task management workflow.
        </p>
      </Card>
    </div>
  );
}
