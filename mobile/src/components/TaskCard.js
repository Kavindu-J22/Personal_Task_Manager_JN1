import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity } from 'react-native';
import { COLORS, SPACING, ROUNDING, SHADOW } from '../theme';
import { CheckCircle, Circle, Tag, Calendar } from 'lucide-react-native';

const TaskCard = ({ task, onPress }) => {
  const isCompleted = task.status === 'Completed';
  
  const getCategoryColor = (cat) => {
    switch (cat) {
      case 'Urgent': return COLORS.urgent;
      case 'Work': return COLORS.work;
      default: return COLORS.personal;
    }
  };

  return (
    <TouchableOpacity 
      style={[styles.container, SHADOW.light]} 
      onPress={() => onPress(task)}
      activeOpacity={0.7}
    >
      <View style={styles.header}>
        <View style={styles.statusContainer}>
          {isCompleted ? (
            <CheckCircle size={22} color={COLORS.success} />
          ) : (
            <Circle size={22} color={COLORS.textLight} />
          )}
          <Text style={[styles.title, isCompleted && styles.completedText]}>
            {task.title}
          </Text>
        </View>
        
        <View style={[styles.badge, { backgroundColor: getCategoryColor(task.category) + '15' }]}>
          <Text style={[styles.badgeText, { color: getCategoryColor(task.category) }]}>
            {task.category}
          </Text>
        </View>
      </View>

      {task.description ? (
        <Text style={styles.description} numberOfLines={2}>
          {task.description}
        </Text>
      ) : null}

      <View style={styles.footer}>
        <View style={styles.footerItem}>
          <Calendar size={14} color={COLORS.textLight} />
          <Text style={styles.footerText}>
            {new Date(task.createdAt).toLocaleDateString()}
          </Text>
        </View>
      </View>
    </TouchableOpacity>
  );
};

const styles = StyleSheet.create({
  container: {
    backgroundColor: COLORS.surface,
    padding: SPACING.md,
    borderRadius: ROUNDING.md,
    marginBottom: SPACING.md,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: SPACING.sm,
  },
  statusContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
  },
  title: {
    fontSize: 16,
    fontWeight: '700',
    color: COLORS.text,
    marginLeft: SPACING.sm,
    flex: 1,
  },
  completedText: {
    textDecorationLine: 'line-through',
    color: COLORS.textLight,
  },
  description: {
    fontSize: 14,
    color: COLORS.textLight,
    marginBottom: SPACING.md,
    lineHeight: 20,
  },
  badge: {
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: ROUNDING.full,
    marginLeft: SPACING.sm,
  },
  badgeText: {
    fontSize: 11,
    fontWeight: '700',
    textTransform: 'uppercase',
  },
  footer: {
    flexDirection: 'row',
    borderTopWidth: 1,
    borderTopColor: '#f1f5f9',
    paddingTop: SPACING.sm,
    marginTop: SPACING.xs,
  },
  footerItem: {
    flexDirection: 'row',
    alignItems: 'center',
    marginRight: SPACING.md,
  },
  footerText: {
    fontSize: 12,
    color: COLORS.textLight,
    marginLeft: 4,
  },
});

export default TaskCard;
