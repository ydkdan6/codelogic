import React, { memo } from 'react';
import { Outlet } from 'react-router-dom';
import { useSelector } from 'react-redux';
import { RootState } from '../../store/store';
import Notification from '../ui/Notification';

const Layout = memo(() => {
  const notification = useSelector((state: RootState) => state.ui.notification);

  return (
    <div className="min-h-screen bg-gray-50">
      <Outlet />
      {notification && <Notification />}
    </div>
  );
});

Layout.displayName = 'Layout';
export default Layout;