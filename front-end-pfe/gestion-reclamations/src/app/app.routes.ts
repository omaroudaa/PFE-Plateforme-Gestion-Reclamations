import { Component } from '@angular/core';
import { Routes } from '@angular/router';
import { Login  } from './client/login/login';
import { LoginAdmn } from './login-admn/login-admn';
import { HomePage } from './home-page/home-page';
import { Notfound } from './notfound/notfound';
import { ClientDashbord } from './client/client-dashbord/client-dashbord';
import { AgentDashboardComponent } from './agent/agent-dashboard.component/agent-dashboard.component';
import { AdminDashboardComponent } from './admin/admin-dashboard.component/admin-dashboard.component';
import { RoleGuard } from './role.guard';
import { Default } from './client/default/default';
import { ReclamationForm } from './client/reclamation-form/reclamation-form';
import { VerifyOtpComponent } from './client/otp/otp';
import { OtpAg } from './agent/otp-ag/otp-ag';
import { SuivreReclamation } from './client/suivre-reclamation/suivre-reclamation';
import { History } from './client/history/history';
import { ClientProfile } from './client/client-profile/client-profile';
import { DefaultAG } from './agent/default/default';
import { AgentProfile } from './agent/agent-profile/agent-profile';
import { HistoriqueReclamations } from './agent/historique-reclamations/historique-reclamations';
import { Stats } from './agent/stats/stats';
import { DefaultAd } from './admin/default-ad/default-ad';
import { GestionClients } from './admin/gestion-clients/gestion-clients';
import { GestionAgents } from './admin/gestion-agents/gestion-agents';
import { AdminStats } from './admin/admin-stats/admin-stats';
import { AdminProfile } from './admin/admin-profile/admin-profile';
import { GestionAdmins } from './admin/gestion-admins/gestion-admins';
import { AuditLogsComponent } from './admin/audit-logs/audit-logs';
import { Interaction } from 'chart.js';
import { InteractionsComponent } from './agent/interactions/interactions';

export const routes: Routes = [
    {path:'' , component:HomePage},
    {path:'home' , component : HomePage},

    {path :'login', component : Login},

    {path :'otp', component : VerifyOtpComponent},
    {path :'otpAg', component : OtpAg},

    {path :'loginadmn', component : LoginAdmn},

    {path :'client-home', component : ClientDashbord , children :[
        {path:'' , component :Default},
        {path:'reclamations/new' , component : ReclamationForm},
        {path:'getReclamation' , component :SuivreReclamation},
        {path:'history' , component :History},
        {path :'profil' , component:ClientProfile},
    ]},
    {
        path: 'admin-home',
        component: AdminDashboardComponent,
        canActivate: [RoleGuard],
        data: { roles: ['ADMIN'] },
        children:[
            {path:'' , component:DefaultAd},
            {path:'profil' , component : AdminProfile},
            {path:'gestion-client' , component:GestionClients},
            {path:'gestion-agent' , component:GestionAgents},
            {path:'gestion-admins' , component:GestionAdmins},
            {path:'stats' , component : AdminStats},
            {path:'audit-logs' , component :AuditLogsComponent},
            
        ]
    },
    {
    path: 'agent-home',
    component: AgentDashboardComponent,
    canActivate: [RoleGuard],
    data: { roles: ['AGENT'] } ,
    children:[
        {path:'' , component : DefaultAG},
        {path:'profil' , component : AgentProfile},
        {path:'history' , component : HistoriqueReclamations},
        {path:'stats' , component : Stats},
         {path:'interactions' , component:InteractionsComponent},
    ]
    },
    {path:'**'  , component:Notfound},
];
